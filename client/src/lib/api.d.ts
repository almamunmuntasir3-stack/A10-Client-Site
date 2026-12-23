export declare const API_BASE: string;
export interface ApiFetchOptions extends Omit<RequestInit, "body" | "headers"> {
  auth?: boolean;
  body?: any;
  headers?: Record<string, string>;
}
export declare function apiFetch<T = any>(path: string, options?: ApiFetchOptions): Promise<T>;
export declare function publicFetch<T = any>(path: string, options?: ApiFetchOptions): Promise<T>;
