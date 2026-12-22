"use client";

import type { PropsWithChildren } from "react";
import { App } from "antd";
import { AntdStaticHolder } from "@utils/antdStatic";

// antd <App> gives message/notification/modal access to the theme from
// ConfigProvider; AntdStaticHolder exposes them to modules via @utils/antdStatic.
// component={false}: no extra wrapper element in the DOM.
export const AntdAppProvider = ({ children }: PropsWithChildren) => (
  <App component={false}>
    <AntdStaticHolder />
    {children}
  </App>
);
