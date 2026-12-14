import { ReadingList } from "../components/Editorial";
import { InsideCanopy } from "../components/Expertise";
import { StartGuide } from "../components/ServiceGuide";
import Tour from "../components/Tour";
import Link from "next/link";
import { Grid, Arrow } from "../components/Ui";
import { Schema, meta, ServiceList } from "../components/Shared";
import { data } from "../lib";
export const metadata = meta("");
export default function Home() {
  return (
    <>
      <Schema id="" />
      <Tour />
      <div className="wrap">
        <section id="studio" className="split">
          <small>01 / The studio</small>
          <div>
            <h2>{data.intro}</h2>
            <p>
              We design homes, offices and retail spaces across Ahmedabad. Meet
              us by appointment at A-1103, Titanium Heights, near Vodafone House
              on Corporate Road, Prahlad Nagar.
            </p>
            <Link className="line" href="/about">
              About the studio <Arrow />
            </Link>
            <Link href="/ahmedabad" className="line">
              Explore our Ahmedabad guides <Arrow />
            </Link>
          </div>
        </section>
        <section>
          <div className="between">
            <h2>Selected concepts</h2>
            <Link className="line" href="/projects">
              All projects <Arrow />
            </Link>
          </div>
          <Grid limit={2} />
        </section>
        <InsideCanopy />
        <section className="split">
          <div>
            <small>02 / Expertise</small>
            <h2>Our services</h2>
            <Link className="line" href="/services">
              Find a service <Arrow />
            </Link>
          </div>
          <ServiceList />
        </section>
        <ReadingList />
        <StartGuide />
      </div>
    </>
  );
}
