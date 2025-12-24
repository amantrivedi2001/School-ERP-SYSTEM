import type React from "react"
import "@/app/globals.css"
import { Inter } from "next/font/google"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { SessionProvider } from "next-auth/react"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "ERP",
  description: "Enterprise Resource Planning System for Schools",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <SessionProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            {children}
            <Toaster position="top-center" richColors={true} closeButton={true} theme={"system"} />
            <footer className="bg-white dark:bg-black flex flex-col sm:flex-row items-center justify-center gap-2 py-4 bg-light_brown text-black text-center">
        <img
            src="/panthar.svg"
            alt="Panthar Infohub Logo"
            className="h-10 w-auto dark:bg-white dark:rounded-2xl"
        />
        <span className="text-sm sm:text-base whitespace-nowrap dark:text-white">
            DEVELOPED BY AMAN TRIVEDI
          </span>
      </footer>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
