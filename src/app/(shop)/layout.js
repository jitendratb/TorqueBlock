import { Suspense } from "react";
import Header from "@/components/organisms/header";
import { PageShellMain } from "./Components/PageShell";
import EnterprisePreFooter from "../(home)/component/PreFooter";
import Footer from "../(home)/component/Footer";


export const viewport = {
    themeColor: "#000000",
    viewportFit: "cover",
};

export default function HomeLayout({ children }) {
    return (
        <div>
            <Header />
            <PageShellMain>
                {children}
            </PageShellMain>
            <Suspense fallback={null}>
                <EnterprisePreFooter />
            </Suspense>
            <Suspense fallback={null}>
                <Footer />
            </Suspense>
        </div>

    );
}
