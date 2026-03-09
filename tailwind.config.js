/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                minimal: {
                    bg: '#212121',
                    panel: '#323232',
                    teal: '#0D7377',
                    cyan: '#14FFEC'
                }
            }
        },
    },
    plugins: [],
}
