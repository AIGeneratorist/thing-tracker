import "./globals.css";

export const metadata = {
	title: "Thing Tracker",
	description: "A full-stack application that keeps track of various things"
};

export default function RootLayout({children}) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
