import { CHAT } from "@/constants/rest.const.ts";
import {
  ChatContact,
  ChatDataResponse,
  SendMessagePayload,
} from "@/types/chat.types.ts";
import apiClient from "@/utils/axios";

export const getChatContacts = async (): Promise<ChatContact[]> => {
  try {
    const response = await apiClient.get<ChatContact[]>(CHAT.CONTACTS);
    return response.data;
  } catch (error: any) {
    console.error("Failed to fetch chat contacts:", error?.message);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error("Could not fetch chat contacts. Please try again later.");
  }
};

export const getChatMessages = async (
  chatId: string,
): Promise<ChatDataResponse> => {
  try {
    const response = await apiClient.get<ChatDataResponse>(
      CHAT.MESSAGES(chatId),
    );
    return response.data;
  } catch (error: any) {
    console.error(
      `Failed to fetch messages for chatId ${chatId}:`,
      error?.message,
    );
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error("Could not fetch chat messages. Please try again later.");
  }
};

export const sendChatMessage = async (
  data: SendMessagePayload,
): Promise<Record<string, any>> => {
  try {
    const response = await apiClient.post<Record<string, any>>(CHAT.SEND, data);
    return response.data;
  } catch (error: any) {
    console.error("Failed to send chat message:", error?.message);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error("Could not send chat message. Please try again later.");
  }
};

export const uploadChatFile = async (
  file: File | Blob,
  filename?: string,
): Promise<{ url: string }> => {
  try {
    const formData = new FormData();
    const resolvedName =
      filename || (file instanceof File ? file.name : "voice_record.webm");

    formData.append("file", file, resolvedName);

    const response = await apiClient.post<{ url: string }>(
      CHAT.UPLOAD,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data;
  } catch (error: any) {
    console.error("Failed to upload chat file:", error?.message);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error("خطا در بارگذاری فایل. لطفاً مجدداً تلاش کنید.");
  }
};
