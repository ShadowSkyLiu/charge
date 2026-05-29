import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { wechatConfig } from '../config';

export class WechatPay {
  private appId: string;
  private mchId: string;
  private mchKey: string;
  private notifyUrl: string;

  constructor() {
    this.appId = wechatConfig.appId;
    this.mchId = wechatConfig.mchId;
    this.mchKey = wechatConfig.mchKey;
    this.notifyUrl = wechatConfig.notifyUrl;
  }

  async getOpenid(code: string): Promise<string> {
    const url = 'https://api.weixin.qq.com/sns/jscode2session';
    const response = await axios.get(url, {
      params: {
        appid: this.appId,
        secret: wechatConfig.secret,
        js_code: code,
        grant_type: 'authorization_code',
      },
    });

    if (response.data.errcode) {
      throw new Error(`获取openid失败: ${response.data.errmsg}`);
    }

    return response.data.openid;
  }

  async unifiedOrder(params: {
    orderId: string;
    totalFee: number;
    openid: string;
    description: string;
  }): Promise<any> {
    const { orderId, totalFee, openid, description } = params;
    const nonceStr = uuidv4().replace(/-/g, '');
    const timeStamp = Math.floor(Date.now() / 1000).toString();

    const signParams = {
      appid: this.appId,
      mch_id: this.mchId,
      nonce_str: nonceStr,
      body: description,
      out_trade_no: orderId,
      total_fee: Math.round(totalFee * 100),
      spbill_create_ip: '127.0.0.1',
      notify_url: this.notifyUrl,
      trade_type: 'JSAPI',
      openid: openid,
    };

    const sign = this.generateSign(signParams);
    const xml = this.buildXml({ ...signParams, sign });

    try {
      const response = await axios.post(
        'https://api.mch.weixin.qq.com/pay/unifiedorder',
        xml,
        {
          headers: { 'Content-Type': 'text/xml' },
        }
      );

      const result = this.parseXml(response.data);
      if (result.return_code === 'SUCCESS' && result.result_code === 'SUCCESS') {
        return {
          timeStamp,
          nonceStr,
          package: `prepay_id=${result.prepay_id}`,
          signType: 'MD5',
          paySign: this.generatePaySign(timeStamp, nonceStr, result.prepay_id),
        };
      } else {
        throw new Error(result.err_code_des || '统一下单失败');
      }
    } catch (err: any) {
      throw new Error(`微信支付统一下单失败: ${err.message}`);
    }
  }

  verifyNotify(data: any): boolean {
    const { sign, ...params } = data;
    const calculatedSign = this.generateSign(params);
    return calculatedSign === sign;
  }

  private generateSign(params: Record<string, any>): string {
    const sortedKeys = Object.keys(params).sort();
    const signStr = sortedKeys
      .filter((key) => params[key])
      .map((key) => `${key}=${params[key]}`)
      .join('&');
    const signStrWithKey = `${signStr}&key=${this.mchKey}`;
    return crypto
      .createHash('md5')
      .update(signStrWithKey)
      .digest('hex')
      .toUpperCase();
  }

  private generatePaySign(timeStamp: string, nonceStr: string, prepayId: string): string {
    const signParams = {
      appId: this.appId,
      timeStamp,
      nonceStr,
      package: `prepay_id=${prepayId}`,
      signType: 'MD5',
    };
    return this.generateSign(signParams);
  }

  private buildXml(params: Record<string, any>): string {
    let xml = '<xml>';
    for (const [key, value] of Object.entries(params)) {
      xml += `<${key}><![CDATA[${value}]]></${key}>`;
    }
    xml += '</xml>';
    return xml;
  }

  public parseXml(xml: string): Record<string, any> {
    const result: Record<string, any> = {};
    const regex = /<(\w+)><!\[CDATA\[([^\]]*)\]\]><\/\1>/g;
    let match;
    while ((match = regex.exec(xml)) !== null) {
      result[match[1]] = match[2];
    }
    return result;
  }
}

export const wechatPay = new WechatPay();
