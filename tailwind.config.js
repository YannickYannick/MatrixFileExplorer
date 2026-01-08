/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'depth-0': '#1f2937',
                'depth-1': '#374151',
                'depth-2': '#4b5563',
                'depth-3': '#6b7280',
                'depth-4': '#9ca3af',
                'depth-5': '#d1d5db',
            },
            borderWidth: {
                '3': '3px',
            },
        },
    },
    plugins: [],
}
