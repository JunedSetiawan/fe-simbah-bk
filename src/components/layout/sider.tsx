import React from "react";
import {
  type TreeMenuItem as ITreeMenu,
  useCanWithoutCache,
  useMenu,
  useLink,
} from "@refinedev/core";
import { useQuery } from "@tanstack/react-query";
import { ThemedTitle as ThemedTitleV2, useThemedLayoutContext } from "@refinedev/antd";
import {
  UnorderedListOutlined,
} from "@ant-design/icons";
import {
  Layout,
  Menu,
  Grid,
  theme,
  type MenuProps,
} from "antd";
import type { RefineThemedLayoutSiderProps as RefineThemedLayoutV2SiderProps } from "@refinedev/antd";
import LogoImage from "@/public/logo/logo-smkn-jenangan.png";
import Image from "next/image";
import { MobileBottomNavbar } from "./mobileBottomNavbar";

const CustomTitle = ({ collapsed }: { collapsed: boolean }) => {
  return (
    <div className="flex items-center gap-4">
      {/* Your custom logo */}
      <Image
        src={LogoImage}
        alt="Logo"
        style={{ height: collapsed ? "36px" : "36px", width: "auto" }}
      />
      {!collapsed && (
        <div className="flex flex-col">
          <h4 className="text-white text-lg font-semibold m-0">SI-PEKA</h4>
          <h3 className="text-white text-sm m-0 font-light">
            SMKN 1 JENANGAN PONOROGO
          </h3>
        </div>
      )}
    </div>
  );
};

export const ThemedSiderV2: React.FC<RefineThemedLayoutV2SiderProps> = ({
  Title: TitleFromProps,
  meta,
  fixed,
  activeItemDisabled = false,
}) => {
  const { token } = theme.useToken();
  const {
    siderCollapsed,
    setSiderCollapsed,
    setMobileSiderOpen,
  } = useThemedLayoutContext();

  const Link = useLink();
  const { menuItems, selectedKey, defaultOpenKeys } = useMenu({ meta });
  const breakpoint = Grid.useBreakpoint();
  const { can } = useCanWithoutCache();

  const isMobile =
    typeof breakpoint.lg === "undefined" ? false : !breakpoint.lg;

  const RenderToTitle = TitleFromProps ?? CustomTitle ?? ThemedTitleV2;

  // Which menu items the user may see (replaces <CanAccess> around each item,
  // which antd's `items` API cannot hold).
  const flattenMenu = (tree: ITreeMenu[]): ITreeMenu[] =>
    tree.flatMap((item) => [item, ...flattenMenu(item.children)]);
  const flatMenu = flattenMenu(menuItems);
  const { data: allowedKeys } = useQuery({
    queryKey: ["sider-access", flatMenu.map((item) => item.key)],
    queryFn: async () => {
      const results = await Promise.all(
        flatMenu.map(async (item) => {
          if (!can) return item.key;
          const { can: allowed } = await can({
            resource: item.name,
            action: "list",
            params: { resource: item },
          });
          return allowed ? item.key : null;
        })
      );
      return new Set(results.filter((key): key is string => key !== null));
    },
  });

  const toMenuItems = (tree: ITreeMenu[]): MenuProps["items"] =>
    tree
      .filter((item) => allowedKeys?.has(item.key))
      .map((item) => {
        const { icon, label, route, key, children, meta } = item;

        if (children.length > 0) {
          return {
            key,
            icon: icon ?? <UnorderedListOutlined />,
            label,
            style: { whiteSpace: "nowrap", color: "white" },
            children: toMenuItems(children),
          };
        }

        const isSelected = key === selectedKey;
        const isRoute = !(meta?.parent !== undefined && children.length === 0);
        const linkStyle: React.CSSProperties =
          activeItemDisabled && isSelected ? { pointerEvents: "none" } : {};

        return {
          key,
          icon: icon ?? (isRoute ? <UnorderedListOutlined /> : undefined),
          style: {
            ...linkStyle,
            whiteSpace: "nowrap",
            color: "white",
            marginTop: "12px",
          },
          label: (
            <Link
              to={route ?? ""}
              style={{
                ...linkStyle,
                color: "white",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              {label}
            </Link>
          ),
        };
      });

  const SIDEBAR_WIDTH = 250;

  const renderMenu = () => {
    return (
      <Menu
        className="bg-primary"
        selectedKeys={selectedKey ? [selectedKey] : []}
        defaultOpenKeys={defaultOpenKeys}
        mode="inline"
        style={{
          backgroundColor: "rgba(44, 89, 90, 1)",
          paddingTop: "25px",
          border: "none",
          overflow: "auto",
          minHeight: "auto",
        }}
        theme="dark"
        inlineCollapsed={siderCollapsed && !isMobile}
        onClick={() => {
          setMobileSiderOpen(false);
        }}
        items={toMenuItems(menuItems)}
      />
    );
  };

  // Return mobile bottom navigation for mobile devices
  if (isMobile) {
    return <MobileBottomNavbar />;
  }

  const siderStyles: React.CSSProperties = {
    backgroundColor: "rgba(44, 89, 90, 1)",
    borderRight: `1px solid ${token.colorBgElevated}`,
    color: "white",
  };

  if (fixed) {
    siderStyles.position = "fixed";
    siderStyles.top = 0;
    siderStyles.height = "100vh";
    siderStyles.zIndex = 999;
  }

  return (
    <>
      {fixed && (
        <div
          style={{
            width: siderCollapsed ? "80px" : "250px",
            transition: "all 0.2s",
          }}
        />
      )}
      <Layout.Sider
        style={siderStyles}
        collapsible
        collapsed={siderCollapsed}
        onCollapse={(collapsed, type) => {
          if (type === "clickTrigger") {
            setSiderCollapsed(collapsed);
          }
        }}
        width={SIDEBAR_WIDTH}
        collapsedWidth={80}
        breakpoint="lg"
        trigger={null}
      >
        <div
          className="bg-primary text-white"
          style={{
            marginTop: "20px",
            width: siderCollapsed ? "80px" : "250px",
            padding: siderCollapsed ? "0" : "0 16px",
            display: "flex",
            justifyContent: siderCollapsed ? "center" : "flex-start",
            alignItems: "center",
            height: "64px",
            fontSize: "14px",
          }}
        >
          <RenderToTitle collapsed={siderCollapsed} />
        </div>
        {renderMenu()}
      </Layout.Sider>
    </>
  );
};
