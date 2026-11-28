import { APP_NAME } from "@/lib/constants";

async function getCurrentYear() {
    'use cache';

    return new Date().getFullYear();
}

const Footer = async () => {

    const currentYear = await getCurrentYear();

    return (
        <footer className="border-t">
            <div className="p-5 flex-center">
                {currentYear} {APP_NAME}. All Rights Reserved
            </div>
        </footer>
    )

}

export default Footer;
