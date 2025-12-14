import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/app/**/*.{ts,tsx}",
        "./src/components/**/*.{ts,tsx}",
        "./src/lib/**/*.{ts,tsx}",
        "./src/data/**/*.{ts,tsx}",
        "./src/types/**/*.{ts,tsx}",
        "./src/store/**/*.{ts,tsx}"
    ],
    theme: {
        extend: {
            borderRadius: {
                xl: "1rem",
                "2xl": "1.25rem",
                "3xl": "1.5rem"
            },
            boxShadow: {
                soft: "0 12px 40px rgba(0,0,0,0.08)"
            },
            colors: {
                ink: {
                    50: "#F7F7F6",
                    100: "#ECEBE8",
                    200: "#D7D5CF",
                    300: "#B9B6AD",
                    400: "#8A867D",
                    500: "#6E6A62",
                    600: "#57544E",
                    700: "#45423E",
                    800: "#363431",
                    900: "#1D1C1A"
                }
            }
        }
    },
    plugins: []
};

export default config;
