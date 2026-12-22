"use client";

import { dataProviders } from "@providers/data-provider";

const API_URL = process.env.NEXT_PUBLIC_BE_URL as string;

export type WhatsAppPayload = {
  target: string;
  message: string;
  /** Unix timestamp (seconds) to schedule the message. */
  schedule?: number;
  /** Seconds Fonnte waits between messages. */
  delay?: number;
};

/**
 * Send a WhatsApp message through the backend (POST /whatsapp/send).
 * The Fonnte token stays on the server; the backend only accepts numbers
 * that belong to a parent, student or teacher.
 */
export const sendWhatsApp = async (payload: WhatsAppPayload) => {
  try {
    const { data } = await dataProviders.custom({
      url: `${API_URL}/whatsapp/send`,
      method: "post",
      payload,
    });
    return data;
  } catch (error: any) {
    throw new Error(error?.message || "Failed to send WhatsApp message");
  }
};
