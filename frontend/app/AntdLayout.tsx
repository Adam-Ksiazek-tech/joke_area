"use client";

import { Layout, Menu } from "antd";
import Link from "next/link";
import styles from "./menu.module.css";
import { usePathname } from "next/navigation";

import TopWidget from "@/components/TopWidget";
import TopWidgetHorizontal from "@/components/TopWidgetHorizontal";

const { Header, Content } = Layout;

const disabledWidget = true;

export default function AntdLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <Layout className="min-h-screen">
      <Header className="flex items-center bg-white shadow px-6">
        <div className="font-bold text-lg mr-8">Front Joke</div>

        <Menu
          mode="horizontal"
          selectedKeys={[pathname]}          
          
          className={`${styles.menu} flex-1 border-none`}
          items={[
            { key: "/", label: <Link href="/">Home</Link> },
            { key: "/diax-clear-messages", label: <Link href="/diax-clear-messages">Clear messages</Link> },
            { key: "/diax-upload-json", label: <Link href="/diax-upload-json">Upload JSON</Link> },
            { key: "/diax-import-json", label: <Link href="/diax-import-json">Import JSON (legacy)</Link> },
            { key: "/diax-messages", label: <Link href="/diax-messages">Diax Messages</Link> },
            { key: "/diax-by-sender", label: <Link href="/diax-by-sender">By Sender</Link> },

            {
              key: "Generate Output",
              label: "Generate",
              children: [
                {
                  key: "/diax-export-txt",
                  label: <Link href="/diax-export-txt">Generate TXT Format</Link>,
                },
                {
                  key: "/diax-export-tuple",
                  label: <Link href="/diax-export-tuple">Generate Tuple Format</Link>,
                },
                {
                  key: "/diax-export-json",
                  label: <Link href="/diax-export-json">Generate JSON Format</Link>,
                },

                {
                  type: "divider",
                },
                {
                  key: "/diax-generate-lucky-diax-by-file",
                  label: (
                    <Link href="/diax-generate-lucky-diax-by-file">
                      Generate Lucky Diax by File
                    </Link>
                  ),
                },
                {
                  type: "divider",
                },
                {
                  key: "/poker-nk",
                  label: (
                    <Link href="/poker-nk">
                      Generate Poker NK
                    </Link>
                  ),
                },

                
              ],
            },
            {
              key: "members",
              label: "Members",
              children: [
                {
                  key: "/members/import",
                  label: <Link href="/members/import">Members import</Link>,
                },
                {
                  key: "/members/list",
                  label: <Link href="/members/list">Members list</Link>,
                },
              ],
            },
          ]}
        />
      </Header>

      <div className="bg-gray-50 px-6 py-4 border-b">
        <div className="flex gap-4">
          {!disabledWidget && (
            <TopWidget
              apiUrl={`${process.env.NEXT_PUBLIC_API_URL}/diax/top`}
              defaultLimit={3}
            />
          )}
        </div>

        <div className="flex gap-4">
          <TopWidgetHorizontal
            apiUrl={`${process.env.NEXT_PUBLIC_API_URL}/diax/top`}
            defaultLimit={3}
          />
        </div>
      </div>

      <Content className="p-6">{children}</Content>
    </Layout>
  );
}