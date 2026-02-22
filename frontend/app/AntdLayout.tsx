"use client";

import { Layout, Menu } from "antd";
import Link from "next/link";
import styles from "./menu.module.css";

import TopWidget from "@/components/TopWidget";
import TopWidgetHorizontal from "@/components/TopWidgetHorizontal";

const { Header, Content } = Layout;

const disabledWidget = true;

export default function AntdLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Layout className="min-h-screen">
      <Header className="flex items-center bg-white shadow px-6">
        <div className="font-bold text-lg mr-8">Front Joke</div>

        <Menu
          mode="horizontal"
          className={`${styles.menu} flex-1 border-none`}
          items={[
            { key: "home", label: <Link href="/">Home</Link> },
            { key: "delete", label: <Link href="/diax-clear-messages">Clear messages</Link> },
            { key: "import", label: <Link href="/diax-import-json">Import JSON</Link> },
            { key: "messages", label: <Link href="/diax-messages">Diax Messages</Link> },
            { key: "sender", label: <Link href="/diax-by-sender">By Sender</Link> },
            { key: "export-ranking", label: <Link href="/diax-export-ranking">Generate Ranking</Link> },
            { key: "export-json", label: <Link href="/diax-export-json">Generate JSON</Link> },
            {
              key: "members",
              label: "Members",
              children: [
                {
                  key: "members-import",
                  label: <Link href="/members/import">Members import</Link>,
                },
                {
                  key: "members-list",
                  label: <Link href="/members/list">Members list</Link>,
                },
              ],
            },              
            { key: "crosshair", label: <Link href="/diax-crosshair">Crosshair</Link> },
          ]}
        />
      </Header>
      
      {/* 🔹 DASHBOARD STRIP */}
      <div className="bg-gray-50 px-6 py-4 border-b">
        <div className="flex gap-4">
          {!disabledWidget &&
            <TopWidget            
              apiUrl={`${process.env.NEXT_PUBLIC_API_URL}/diax/top`}
              defaultLimit={3}
            />
          }
        </div>
        <div className="flex gap-4">
          <TopWidgetHorizontal
            apiUrl={`${process.env.NEXT_PUBLIC_API_URL}/diax/top`}
            defaultLimit={3}
          />
        </div>
      </div>
      
      <Content className="p-6">
        {children}
      </Content>
      
    </Layout>
  );
}
