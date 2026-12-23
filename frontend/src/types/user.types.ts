import { UserRoleType, UserStatusType } from "@/constants/roles.const";

export interface User {
  id: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  profileImageUrl?: string | null;
  nationalCode?: string;
  role: UserRoleType;
  status: UserStatusType;
  createdAt?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  nationalCode: string;
  email?: string;
  role: "TEACHER" | "STUDENT";
}

export interface AuthResponse {
  message: string;
  user?: User;
}
