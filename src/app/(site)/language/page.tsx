import { SectionPage, sectionMetadata } from "@/components/site/section-page";
export const revalidate = 3600;
export const metadata = sectionMetadata("language");
export default function Page() { return <SectionPage section="language" />; }
