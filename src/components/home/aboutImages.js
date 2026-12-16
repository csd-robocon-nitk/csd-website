import AboutSection from "./about";

export default async function getAboutImages(){
    const token = process.env.NEXT_PUBLIC_TOKEN
	if (!token) {
		throw new Error("Token not found!")
	}

    try {
		const res = await fetch(
			`${process.env.NEXT_PUBLIC_STRAPI_API_URL}/api/home-page-about-us?populate=*`,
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
		if (!data || !data.data) {
			return null
		}

		const entry = Array.isArray(data.data) ? data.data[0] : data.data
		if (!entry || !entry.attributes) {
			return null
		}

		const about_images = entry.attributes
		return (about_images)
	} catch (err) {
		console.error(err)
		return null
	}
}
