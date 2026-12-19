// Logic only, nothing to restyle. Google Analytics 4, loaded after the page is interactive and only when
// NEXT_PUBLIC_GA_ID is set to a real measurement id (G-XXXX). Empty = no script at all.

import Script from "next/script";

export default function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID ?? "";
  if (!/^G-[A-Z0-9]{4,}$/.test(id)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
