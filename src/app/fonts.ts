import localFont from "next/font/local";

export const myFont = localFont({
    src: "../public/fonts/PretendardVariable.woff2",
    weight: "45 920",
    display: "swap",
    variable: "--font-myfont", // CSS 변수로 지정
});
