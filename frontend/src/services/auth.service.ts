import { apiClient } from "@/utils/axios";
import { REST_ENDPOINTS } from "@/constants/rest.const";
import { User, LoginCredentials, RegisterPayload, AuthResponse } from "@/types/user.types";

export const loginUser = async (credentials: LoginCredentials): Promise<User> => {
  try {
    const response = await apiClient.post<AuthResponse>(REST_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data.user!;
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.message || "ورود ناموفق بود. لطفاً اطلاعات خود را بررسی کنید.";
    throw new Error(errorMsg);
  }
};

export const registerUser = async (payload: RegisterPayload): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>(REST_ENDPOINTS.AUTH.REGISTER, payload);
    return response.data;
  } catch (error: any) {
    const data = error.response?.data;
    const fieldErrors = data?.errors as Record<string, string> | undefined;
    const firstFieldError = fieldErrors ? Object.values(fieldErrors)[0] : undefined;
    const errorMsg = firstFieldError || data?.message || error.message || "ثبت‌نام با خطا مواجه شد.";
    const customError: any = new Error(errorMsg);
    if (fieldErrors) {
      customError.fieldErrors = fieldErrors;
    }
    throw customError;
  }
};

export const getCurrentUser = async (): Promise<User> => {
  try {
    const response = await apiClient.get<User>(REST_ENDPOINTS.AUTH.ME);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "کاربر احرازهویت نشده است.");
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await apiClient.post(REST_ENDPOINTS.AUTH.LOGOUT);
  } catch (error: any) {
    console.warn("Logout request warning:", error);
  }
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string
): Promise<string> => {
  try {
    const response = await apiClient.post<{ message: string }>(
      REST_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      { currentPassword, newPassword }
    );
    return response.data?.message || "رمز عبور با موفقیت تغییر یافت";
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "خطا در تغییر رمز عبور");
  }
};

export const updateProfile = async (payload: {
  firstName: string;
  lastName: string;
  email?: string;
}): Promise<User> => {
  try {
    const response = await apiClient.put<User>(REST_ENDPOINTS.AUTH.ME, payload);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "خطا در بروزرسانی اطلاعات پروفایل");
  }
};

export const uploadProfileAvatar = async (file: File): Promise<User> => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<User>(REST_ENDPOINTS.AUTH.AVATAR, formData);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "خطا در آپلود تصویر پروفایل");
  }
};
