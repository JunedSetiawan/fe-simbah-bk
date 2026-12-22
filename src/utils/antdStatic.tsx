"use client";

import { useEffect } from "react";
import { App } from "antd";
import type { MessageInstance } from "antd/es/message/interface";
import type { NotificationInstance } from "antd/es/notification/interface";
import type { ModalStaticFunctions } from "antd/es/modal/confirm";

// antd's static message/notification/Modal.confirm cannot read the theme from
// React context. These are the context-aware instances from <App>, captured by
// <AntdStaticHolder /> (mounted inside <App>), so any module can import them.
let message: MessageInstance;
let notification: NotificationInstance;
let modal: Omit<ModalStaticFunctions, "warn">;

export const AntdStaticHolder = () => {
  const app = App.useApp();
  useEffect(() => {
    message = app.message;
    notification = app.notification;
    modal = app.modal;
  }, [app]);
  return null;
};

export { message, notification, modal };
