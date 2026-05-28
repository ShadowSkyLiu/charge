import type { IRequestOptions } from 'miniprogram-api-promise';

const app = getApp<IAppOption>();

const baseUrl = app?.globalData?.baseUrl || 'http://localhost:3000';

export interface RequestResult<T = any> {
  code: number;
  message: string;
  data?: T;
}

export const request = async <T = any>(
  url: string,
  options: IRequestOptions = {}
): Promise<T> => {
  const token = wx.getStorageSync('token');

  const header: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.header,
  };

  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${url}`,
      ...options,
      header,
      success: (res) => {
        const result = res.data as RequestResult<T>;
        if (result.code === 0) {
          resolve(result.data as T);
        } else {
          wx.showToast({
            title: result.message || '请求失败',
            icon: 'none',
          });
          reject(new Error(result.message));
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none',
        });
        reject(err);
      },
    });
  });
};

export const get = <T = any>(url: string, params?: any): Promise<T> => {
  return request<T>(url, {
    method: 'GET',
    data: params,
  });
};

export const post = <T = any>(url: string, data?: any): Promise<T> => {
  return request<T>(url, {
    method: 'POST',
    data,
  });
};

export const put = <T = any>(url: string, data?: any): Promise<T> => {
  return request<T>(url, {
    method: 'PUT',
    data,
  });
};
