import React from "react";
import { Scroll } from "./sponsors";

async function Sponsors() {
  const token = process.env.NEXT_PUBLIC_TOKEN;
  if (!token) {
    throw new Error("Token not found!");
  }

  let items = []
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_STRAPI_API_URL}/api/sponsors?populate=*`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-cache",
      }
    )

    if (!res.ok) {
      throw new Error(`Failed to fetch data: ${res.status} ${res.statusText}`)
    }

    const data = await res.json()
    if (Array.isArray(data?.data)) {
      items = data.data.filter(
        (sponsor) => !!sponsor?.attributes?.logo?.data?.attributes
      )
    }
  } catch (err) {
    console.error(err)
  }

  return (
    <section className="flex flex-col mb-12 justify-center items-center gap-8" id="partners">
      <h1 className="text-4xl font-bold top-16 pt-12">Our Partners</h1>
      <div className="h-fit flex flex-col antialiased items-center justify-center relative overflow-hidden w-11/12 mx-auto">
        <Scroll items={items} direction="left" speed="slow" />
      </div>
      <div>

      </div>
    </section>
  );
}

export default Sponsors;
