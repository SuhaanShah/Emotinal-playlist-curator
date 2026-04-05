import './globals.css';

export const metadata = {
    title: 'Emotion Playlist Curator',
    description: 'AI reads your mood and crafts the perfect playlist',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="min-h-screen antialiased">{children}</body>
        </html>
    );
}