import TetsimonialsContent from "./TestimonialsContent"

export default async function Testimonials() {
	const token = process.env.NEXT_PUBLIC_TOKEN
	if (!token) {
		throw new Error("Token not found!")
	}

	let testimonials = []

	try {
		const res = await fetch(
			`${process.env.NEXT_PUBLIC_STRAPI_API_URL}/api/testimonials?populate=*`,
			{
				headers: {
					Authorization: `Bearer ${token}`
				},
				cache: "no-cache"
			}
		)

		if (!res.ok) {
			throw new Error(`Failed to fetch data: ${res.status} ${res.statusText}`)
		}

		const data = await res.json()
		if (!data || !Array.isArray(data.data)) {
			return (
				<section className="py-8 overflow-hidden relative bg-sky-50" id="testimonials">
					<h1 className="text-4xl mb-8 font-bold text-center text-sky-950">Testimonials</h1>
				</section>
			)
		}

		testimonials = data.data.filter((t) => t && t.attributes)
	} catch (err) {
		console.error(err)
	}

	return (
		<section className="py-8 overflow-hidden relative bg-sky-50" id="testimonials">
			<h1 className="text-4xl mb-8 font-bold text-center text-sky-950">Testimonials</h1>
			<TetsimonialsContent testimonials={testimonials} />
		</section>
	)
}
