import { LanguageProvider, Motto } from "./language";
import "@fontsource-variable/inter";
import "./globals.css";
import { Header } from "./workspace";
export const metadata = {
  title: "EntrepreneursFactory AI",
  description:
    "Imagine. Create. Build. Grow. Six guided tools for starting a business.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <Header />
          {children}
          <footer>
            <div className="wrap flex flex-wrap justify-between gap-3">
              <strong>EntrepreneursFactory AI</strong> <Motto />
            </div>
          </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}
