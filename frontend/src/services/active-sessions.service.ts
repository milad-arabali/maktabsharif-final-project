import apiClient from "@/utils/axios";
import { USERS } from "@/constants/rest.const";
import { ActiveSession } from "@/types/active-session.types";

export const getOnlineSessions = async (): Promise<ActiveSession[]> => {
  const response = await apiClient.get<ActiveSession[]>(USERS.ONLINE_SESSIONS);
  return response.data;
};

export const revokeOnlineSession = async (sessionId: string): Promise<void> => {
  await apiClient.delete(`${USERS.ONLINE_SESSIONS}/${sessionId}`);
};
