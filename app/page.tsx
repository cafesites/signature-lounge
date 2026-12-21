import { CartBar } from "@/components/CartBar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { MenuBrowser } from "@/components/MenuBrowser";
import { Motion } from "@/components/Motion";
import { ALL_ITEMS } from "@/lib/menu";
import { photoFor } from "@/lib/photos";

export default function Home() {
  return (
    <>
      <Motion />
      <Header />
      <main>
        <Hero />
        <MenuBrowser
          photos={Object.fromEntries(ALL_ITEMS.flatMap(({ item }) => (photoFor(item.id) ? [[item.id, photoFor(item.id)!]] : [])))}
        />
      </main>
      <Footer />
      <CartBar />
      <CartDrawer />
    </>
  );
}
