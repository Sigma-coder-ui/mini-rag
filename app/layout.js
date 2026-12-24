import "./globals.css";
export const metadata = { title: "Mini RAG", description: "Ask questions about your text, with citations" };
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
