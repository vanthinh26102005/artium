import "@/styles/globals.css";
import type { ReactElement } from "react";
import type { AppProps } from "next/app";
import { AuthBootstrap } from "@shared/components/auth/AuthBootstrap";
import { AppLayout } from "@shared/components/layout/AppLayout";
import type { NextPageWithLayout } from "@shared/types/next";

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout =
    Component.getLayout ?? ((page: ReactElement) => <AppLayout>{page}</AppLayout>);

  const page = getLayout(<Component {...pageProps} />);

  return (
    <>
      <AuthBootstrap />
      {page}
    </>
  );
}
