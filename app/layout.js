import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SessionContextProvider } from "@/src/components/SessionContextProvider";
import Navbar from "@/src/components/Navbar"; // Import the Navbar component
import { Toaster } from 'react-hot-toast'; // Import Toaster for global toasts

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Job Application Dashboard",
  description: "Track your job applications and leads with ease.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark"> {/* Added 'dark' class here */}
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SessionContextProvider>
          <Toaster /> {/* Place Toaster here for global access */}
          <Navbar /> {/* Render the Navbar */}
          {children}
        </SessionContextProvider>
      </body>
    </html>
  );
}