import type { Metadata, Viewport } from "next";
import "./globals.css";

const amplifyApp = process.env.AMPLIFY_APP_NAME;
const deploymentId = process.env.AMPLIFY_DEPLOYMENT_ID;
const amplifyHost = process.env.AMPLIFY_ENVIRONMENT_NAME === "production"
  ? amplifyApp
  : amplifyApp && deploymentId && `${deploymentId}--${amplifyApp}`;

export const metadata: Metadata = {
  metadataBase: amplifyHost ? new URL(`https://${amplifyHost}.amplify.app`) : undefined,
  title: "Emoji Cloud on AWS Amplify",
  description: "An emoji voting demo with Next.js SSR and Drizzle on AWS Amplify.",
  openGraph: { type: "website" },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#17181c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
