function parsePage() {
    return {
        meta: parseMeta(),
        product: parseProduct(),
        suggested: parseSuggested(),
        reviews: parseReviews()
    };
}

window.parsePage = parsePage;

function parseMeta() {
    const language = document.documentElement.lang;
    const titleElement = document.querySelector("head title");
    let clearTitle = "";

    if (titleElement) {
        const [firstName] = titleElement.textContent.split("—");
        clearTitle = firstName.trim();
    }

    const keywordsMeta = document.querySelector('meta[name="keywords"]');
    const keywords = [];
    if (keywordsMeta) {
        const parts = keywordsMeta.content.split(",");
        for (const part of parts) {
            keywords.push(part.trim());
        }
    }

    const descriptionMeta = document.querySelector('meta[name="description"]');
    let description = "";
    if (descriptionMeta) {
        description = descriptionMeta.content;
    }

    const ogMetaTags = document.querySelectorAll('meta[property^="og:"]');
    const opengraph = {};
    for (const meta of ogMetaTags) {
        const property = meta.getAttribute("property");
        const content = meta.getAttribute("content");
        if (!property) continue;
        const key = property.replace("og:", "");
        opengraph[key] = content || "";
    }

    return {
        language,
        title: clearTitle,
        keywords,
        description,
        opengraph
    };
}

function parseProduct() {
    const product = document.querySelector(".product");
        if (!product) {
            return {
            id: "",
            isLiked: false,
            images: [],
            title: "",
            priceWithDiscount:0,
            priceWithoutDiscount:0,
            discountProcent:"0%",
            currency:"",
            categories: [],
            tags: [],
            discounts: [],
            properties: {}, 
            description: "",
            };
        }

    const productId = product.getAttribute("data-id");

    const likeButton = product.querySelector(".like")
    let isLiked = false;

    if (likeButton) {
      if (likeButton.classList.contains("active")) {
        isLiked = true;
      }
    }

    const firstMin = product.querySelector(".preview nav button[disabled] img")

    const images = [];

    if (firstMin) {
        const full = firstMin.getAttribute("data-src");
        const thumb = firstMin.getAttribute("src");
        const alt = firstMin.getAttribute("alt");

        const imgParams = {full, thumb, alt}
        images.push(imgParams);
    }
    
    const allMin = product.querySelectorAll(".preview nav img")

    for (let minList of allMin) {

        const full = minList.getAttribute("data-src")
        const thumb = minList.getAttribute("src")
        const alt = minList.getAttribute("alt")

        const minListObj = {full,thumb,alt};

        const isDuplicate = images.some((item) => item.full === full);

        if (!isDuplicate) {
            images.push(minListObj);
        }
    }

    const productTitleElement = product.querySelector("h1");
    let productTitle = "";
        if (productTitleElement) {
            productTitle = productTitleElement.textContent.trim();
        }

    const tagsBlock = product.querySelector(".tags");
    let tagsSort;

    const categories = [];
    const tags = [];
    const discounts = [];

    if (tagsBlock) {
        tagsSort = tagsBlock.querySelectorAll("span");
        for (let tagsData of tagsSort) {
            let tagsColor = tagsData.textContent.trim();
            if (tagsData.classList.contains("green")) { 
                categories.push(tagsColor);
            } else if (tagsData.classList.contains("blue")) {
                tags.push(tagsColor);
            } else if (tagsData.classList.contains("red")) {
                discounts.push(tagsColor);
            }
        }
    }

    const price = product.querySelector(".price");

        let priceWithDiscount = 0;
        let priceWithoutDiscount = 0;
        let discountProcent = "0%";
        let newPriceTextvalut = "";

        if (price) {
            const oldPriceSpan = price.querySelector("span");
            const allPriceText = price.textContent.trim();
            const oldPriceText = oldPriceSpan ? oldPriceSpan.textContent.trim() : "";
            const newPriceText = allPriceText.replace(oldPriceText, "").trim();
            newPriceTextvalut = newPriceText;
            priceWithDiscount = Number(newPriceText.replace(/[^\d]/g, ""));
            priceWithoutDiscount = oldPriceText ? Number(oldPriceText.replace(/[^\d]/g, "")): priceWithDiscount;
        }

        if (priceWithoutDiscount > priceWithDiscount && priceWithDiscount > 0 && priceWithoutDiscount > 0) {
            discountProcent = String(Math.round(((priceWithoutDiscount - priceWithDiscount) / priceWithoutDiscount) * 100) + "%")
        }

        let valut = {
            "$": "USD",
            "€": "EUR",
            "₽": "RUB"
        }

        let currency = newPriceTextvalut[0];

        currency = valut[currency] || "";

    const property = product.querySelector(".properties");

    const properties = {}

    if (property) {
        let propertylist = property.querySelectorAll("li")
        for (let propertyspan of propertylist) {
            let spans = propertyspan.querySelectorAll("span")
            if (spans.length >= 2) {
                let key = spans[0].textContent.trim()
                let value = spans[1].textContent.trim()
                    if (key) {
                    properties[key] = value;
                }
            }
        }
    }

    const descriptionBlock = product.querySelector(".description");

    let description = "";

    if (descriptionBlock) {
        const descriptionClone = descriptionBlock.cloneNode(true);
        let elem = descriptionClone.querySelectorAll("*");
        for (let clearelem of elem) {
            const el = Array.from(clearelem.attributes);
            for (let elf of el) {
                clearelem.removeAttribute(elf.name);
            }
        }
        description = descriptionClone.innerHTML;
    }
        
        return {
            id: productId,
            isLiked,
            images,
            title: productTitle,
            priceWithDiscount,
            priceWithoutDiscount,
            discountProcent,
            currency,
            categories,
            tags,
            discounts,
            properties,
            description,
        };

}

function parseSuggested() {
    const suggested = [];
    const article = document.querySelectorAll(".suggested .items article");

    for (let cards of article) {
        let images = cards.querySelector("img");
        let img = images.getAttribute("src")
        let h3 = cards.querySelector("h3");
        let name = h3.textContent.trim();
        let b = cards.querySelector("b");
        let rawprice = b.textContent.trim();
        let valut = {
            "$": "USD",
            "€": "EUR",
            "₽": "RUB"
        }

        let currency = "";

        for (let symbol in valut) {
                if (rawprice.includes(symbol)) {
                currency = valut[symbol] || "";
                break;
            }
        }
        let cleanPrice = rawprice.replace(/\D/g, "");
        let price = Number(cleanPrice);
        let p = cards.querySelector("p");
        let description = p.textContent.trim();
        suggested.push({ img, name, price, currency, description });
    }
    return {
        suggested
    }
}

function parseReviews() {
    const parseReviews = document.querySelectorAll(".reviews .items article")
    const reviews = [];

    for (let article of parseReviews) {
        let raiting = article.querySelectorAll(".rating .filled")
        let stars = raiting.length;
        let h3 = article.querySelector(".title");
        let title = h3.textContent.trim();
        let p = article.querySelector("p")
        let description = p.textContent.trim();

        let authorblock = article.querySelector(".author");

        let author = {
            name: "",
            avatar: ""
        }
        let date = "";

        if (authorblock) {
            let image = authorblock.querySelector("img");
            author.avatar = image.getAttribute("src");
            let name = authorblock.querySelector("span");
            author.name = name.textContent.trim();
            let i = authorblock.querySelector("i");
            let rewdate = i.textContent.trim();
            date = rewdate.replace(/\//g, ".");
        }
        reviews.push({stars, title, description, author, date})
    }

    return {
       reviews
    }
}