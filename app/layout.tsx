import type { Metadata } from "next";

import "./globals.css";
import "@copilotkit/react-ui/styles.css";
import { CopilotKitProvider } from "./components/CopilotKitProvider";

export const metadata: Metadata = {
  title: "Oh My Agent Demo",
  description: "A demo of the Oh My Agent integrated with CopilotKit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={"antialiased"}>
        <CopilotKitProvider>{children}</CopilotKitProvider>
      </body>
    </html>
  );
}
