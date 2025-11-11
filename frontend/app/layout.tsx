export const metadata = {
  title: 'Investment Access MVP',
  description: 'Goal → IPS → Simulator',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}