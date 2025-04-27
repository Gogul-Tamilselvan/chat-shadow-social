
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				mono: ['Roboto Mono', 'monospace'],
			},
			colors: {
				border: 'hsl(0 0% 20%)',
				input: 'hsl(0 0% 20%)',
				ring: 'hsl(0 0% 40%)',
				background: 'hsl(0 0% 0%)',
				foreground: 'hsl(0 0% 98%)',
				primary: {
					DEFAULT: 'hsl(0 0% 98%)',
					foreground: 'hsl(0 0% 0%)'
				},
				secondary: {
					DEFAULT: 'hsl(0 0% 10%)',
					foreground: 'hsl(0 0% 98%)'
				},
				destructive: {
					DEFAULT: 'hsl(0 84% 60%)',
					foreground: 'hsl(0 0% 98%)'
				},
				muted: {
					DEFAULT: 'hsl(0 0% 15%)',
					foreground: 'hsl(0 0% 70%)'
				},
				accent: {
					DEFAULT: 'hsl(0 0% 20%)',
					foreground: 'hsl(0 0% 98%)'
				},
				popover: {
					DEFAULT: 'hsl(0 0% 5%)',
					foreground: 'hsl(0 0% 98%)'
				},
				card: {
					DEFAULT: 'hsl(0 0% 5%)',
					foreground: 'hsl(0 0% 98%)'
				},
				sidebar: {
					DEFAULT: 'hsl(0 0% 5%)',
					foreground: 'hsl(0 0% 98%)',
					primary: 'hsl(0 0% 98%)',
					'primary-foreground': 'hsl(0 0% 5%)',
					accent: 'hsl(0 0% 10%)',
					'accent-foreground': 'hsl(0 0% 98%)',
					border: 'hsl(0 0% 20%)',
					ring: 'hsl(0 0% 40%)'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
