/* Google Apps Script connection helper. The endpoint must be a deployed /exec URL. */
function getGoogleEndpoint() {
  const url = String(window.CLOTHWEB_APPS_SCRIPT_URL || "").trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) {
    throw new Error("Google Apps Script URL is missing or invalid. Paste the deployed Web App URL ending in /exec into js/config.js.");
  }
  return url;
}

async function sendToGoogle(payload) {
  const endpoint = getGoogleEndpoint();
  // text/plain avoids a browser CORS preflight. Apps Script reads the JSON from e.postData.contents.
  // no-cors responses are opaque, so a successful fetch only confirms dispatch, not server-side storage.
  await fetch(endpoint, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
}

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const image = (id) => `images/learning/${id}.jpg`;
const guides = {
  fabrics: [
    [
      "Cotton",
      "Natural plant fiber",
      "Soft, breathable, absorbent and comfortable for everyday clothing.",
      [
        "Soft and breathable",
        "Highly absorbent",
        "Can wrinkle or shrink if washed improperly",
      ],
      [
        "T-shirts and casual wear",
        "Dresses and shirts",
        "Towels and bed linens",
      ],
      "kotonton",
    ],
    [
      "Linen",
      "Natural plant fiber",
      "Made from flax. Strong, breathable and cool to wear, with a crisp texture.",
      ["Strong and durable", "Very breathable", "Wrinkles easily"],
      ["Summer shirts", "Dresses and trousers", "Tablecloths"],
      "linen",
    ],
    [
      "Silk",
      "Natural animal protein fiber",
      "A smooth, lustrous filament with an elegant drape and lightweight feel.",
      [
        "Smooth and lustrous",
        "Lightweight",
        "Delicate to harsh chemicals and heat",
      ],
      ["Formal wear", "Scarves", "Blouses"],
      "photo-1617627143750-d86bc21e42bb",
    ],
    [
      "Denim",
      "Cotton twill fabric",
      "A sturdy cotton twill fabric recognized by its diagonal weave.",
      ["Durable", "Structured", "May fade with repeated washing"],
      ["Jeans", "Jackets", "Skirts"],
      "photo-1542272604-787c3835535d",
    ],
    [
      "Polyester",
      "Synthetic fiber",
      "A manufactured fiber that resists wrinkles and dries relatively quickly.",
      ["Wrinkle resistant", "Quick drying", "Can feel warm in hot weather"],
      ["Sportswear", "Uniforms", "Blended garments"],
      "polyester",
    ],
    [
      "Wool",
      "Natural animal fiber",
      "An insulating fiber commonly obtained from sheep.",
      ["Warm and insulating", "Resilient", "May shrink or felt with heat"],
      ["Sweaters", "Coats", "Blankets"],
      "wool",
    ],
  ],
  tools: [
    [
      "Fabric scissors",
      "Cutting tool",
      "Sharp shears designed to cut textiles cleanly.",
      [
        "Keep the lower blade close to the table.",
        "Cut with long, even strokes along the marked line.",
        "Store closed and use only for fabric.",
      ],
      "fabricscissors",
    ],
    [
      "Measuring tape",
      "Measuring tool",
      "A flexible ruler for body measurements and curved garment areas.",
      [
        "Keep the tape level and comfortably snug.",
        "Read at the zero point.",
        "Record measurements immediately.",
      ],
      "measuringtape",
    ],
    [
      "Straight pins & pincushion",
      "Holding tool",
      "Pins temporarily hold layers, patterns, hems and seams.",
      [
        "Place pins across the seam where appropriate.",
        "Keep pin heads visible.",
        "Remove pins before they reach the machine needle.",
      ],
      "straightpinsandcusion",
    ],
    [
      "Hand-sewing needles",
      "Stitching tool",
      "Slender metal tools used for hand stitching and finishing.",
      [
        "Choose a needle suitable for fabric and thread.",
        "Thread the eye and secure the thread.",
        "Use even stitches without pulling too tightly.",
      ],
      "handneedles",
    ],
    [
      "Fabric marking tool",
      "Marking tool",
      "Transfers pattern lines, darts, hems and construction marks.",
      [
        "Test the marking tool on a fabric scrap.",
        "Mark on the wrong side when suitable.",
        "Remove marks using product instructions.",
      ],
      "fabricmarkingtool",
    ],
    [
      "Sewing machine",
      "Sewing equipment",
      "Forms stitches efficiently using a needle, thread and feed mechanism.",
      [
        "Thread the machine following its manual.",
        "Test stitches on a fabric scrap.",
        "Guide fabric gently with fingers clear of the needle.",
      ],
      "sewingmachine",
    ],
    [
      "Steam iron",
      "Pressing equipment",
      "Applies controlled heat and pressure to smooth fabric and shape seams.",
      [
        "Check the fabric care label.",
        "Set a suitable temperature.",
        "Press and lift carefully; unplug after use.",
      ],
      "photo-1489274495757-95c7c837b101",
    ],
    [
      "Ruler & tailor's square",
      "Measuring and drafting",
      "Helps draw straight lines, right angles, hems and accurate pattern shapes.",
      [
        "Place ruler firmly on the pattern paper.",
        "Align the square with the reference line.",
        "Recheck and label measurements.",
      ],
      "rulerandtailor'ssquare",
    ],
    [
      "Seam ripper",
      "Unpicking tool",
      "A small pointed tool used to remove unwanted stitches carefully without cutting the fabric.",
      [
        "Slide the pointed tip under one stitch at a time.",
        "Cut the thread gently and remove loose threads.",
        "Keep the blade away from the fabric and store with its cap.",
      ],
      "photo-1452860606245-08befc0ff44b",
    ],
    [
      "Thimble",
      "Hand-sewing protection",
      "A protective cap worn on a finger to help push a hand-sewing needle through fabric.",
      [
        "Choose a thimble that fits securely.",
        "Place it on the finger that pushes the needle.",
        "Push the needle steadily and keep fingers clear of its point.",
      ],
      "thimble",
    ],
  ],
  care: [
    [
      "Washing Clothes",
      "Cleaning",
      "Remove soil and stains while protecting fiber, color and garment construction.",
      [
        "Read the care label.",
        "Sort by color, soil level and fabric type.",
        "Prepare garments: empty pockets and close zippers.",
        "Choose a suitable cycle and water temperature.",
        "Measure detergent and wash without overloading.",
        "Rinse well and remove promptly.",
      ],
      "photo-1626806787461-102c1bfaaea1",
    ],
    [
      "Drying Clothes",
      "Drying",
      "Remove moisture without shrinking, stretching or fading garments.",
      [
        "Check the drying symbol.",
        "Remove excess water gently.",
        "Shake and reshape garments.",
        "Hang sturdy items and lay knits flat.",
        "Provide airflow and avoid excessive heat.",
        "Ensure garments are fully dry before storing.",
      ],
      "photo-1523381210434-271e8be1f52b",
    ],
    [
      "Ironing & Pressing",
      "Finishing",
      "Smooth wrinkles and shape seams with suitable heat and technique.",
      [
        "Read the iron-care symbol.",
        "Prepare a stable ironing board.",
        "Set a suitable temperature.",
        "Test a hidden area if unsure.",
        "Press in controlled sections.",
        "Unplug the iron and allow it to cool safely.",
      ],
      "photo-1489987707025-afc232f7ea0f",
    ],
    [
      "Clothing Storage",
      "Storage",
      "Protect clean garments from moisture, dust, pests and distortion.",
      [
        "Clean garments before storing.",
        "Make sure every item is completely dry.",
        "Hang structured clothing and fold knits.",
        "Use clean, breathable storage spaces.",
        "Avoid overcrowding and inspect stored items.",
      ],
      "photo-1556905055-8f358a7a47b2",
    ],
    [
      "Stain Removal",
      "Spot treatment",
      "Treat stains promptly using a method suitable for the stain and fabric, while avoiding unnecessary rubbing or heat.",
      [
        "Check the garment label and identify the stain if possible.",
        "Blot excess stain gently; do not rub delicate fibers.",
        "Test a suitable stain remover on a hidden area, then rinse or launder as directed.",
      ],
      "photo-1626806787461-102c1bfaaea1",
    ],
    [
      "Mending & Clothing Repair",
      "Garment maintenance",
      "Simple repairs such as replacing a button, closing a small seam opening, or securing a loose hem can extend a garment's useful life.",
      [
        "Inspect the damage and choose a matching thread and needle.",
        "Secure the fabric and repair with small, even stitches.",
        "Fasten thread ends, trim excess thread, and check that the repair is comfortable.",
      ],
      "clothingrepair",
    ],
  ],
  garment: [
    [
      "Design & Plan",
      "Planning",
      "Decide what garment to make, who will wear it, and which fabric and design are appropriate.",
      [
        "Identify the purpose and wearer.",
        "Choose a style and make a simple sketch.",
        "Select suitable fabric and notions.",
        "Prepare a materials list and work plan.",
      ],
      "designandplan",
    ],
    [
      "Take Measurements",
      "Measuring",
      "Accurate body measurements guide pattern size and garment fit.",
      [
        "Use a flexible measuring tape.",
        "Measure over suitable undergarments.",
        "Keep tape level and comfortably snug.",
        "Record all measurements clearly.",
      ],
      "takemeasurements",
    ],
    [
      "Prepare the Pattern",
      "Pattern drafting",
      "Patterns provide shapes and guides for cutting garment pieces.",
      [
        "Select or draft the correct pattern size.",
        "Check pattern symbols and grainline.",
        "Add seam and hem allowances as needed.",
        "Label each pattern piece.",
      ],
      "preppattern",
    ],
    [
      "Lay Out & Cut Fabric",
      "Cutting",
      "Fabric pieces are arranged and cut according to the pattern.",
      [
        "Pre-shrink fabric when appropriate.",
        "Fold and align fabric with grainline.",
        "Pin pattern pieces securely.",
        "Cut accurately with fabric shears.",
      ],
      "layoutandcut",
    ],
    [
      "Sew the Garment",
      "Assembly",
      "Cut pieces are joined using suitable seams and stitching techniques.",
      [
        "Organize pieces in sewing order.",
        "Match notches and seam lines.",
        "Baste or pin before stitching.",
        "Sew with consistent seam allowance.",
      ],
      "sewthegarment",
    ],
    [
      "Finish & Evaluate",
      "Finishing",
      "Finishing gives the garment a neat appearance and checks its fit and quality.",
      [
        "Finish raw edges.",
        "Attach closures and details.",
        "Press seams and hems.",
        "Try on or inspect fit and correct issues.",
      ],
      "finish",
    ],
  ],
  design: [
    [
      "Color",
      "Design element",
      "Color creates mood, contrast, harmony and visual interest.",
      [
        "Choose a color theme.",
        "Test combinations using swatches.",
        "Consider the intended wearer and use.",
      ],
      "photo-1513364776144-60967b0f800f",
    ],
    [
      "Line",
      "Design element",
      "Lines guide the eye and can create movement, direction and visual structure.",
      [
        "Identify the direction of the lines.",
        "Use line placement to emphasize a feature.",
        "Balance lines with other design elements.",
      ],
      "line",
    ],
    [
      "Shape & Form",
      "Design element",
      "Shapes and forms organize motifs and the visual structure of a textile design.",
      [
        "Sketch simple geometric or organic shapes.",
        "Repeat or combine shapes.",
        "Check the overall balance.",
      ],
      "shape",
    ],
    [
      "Texture",
      "Design element",
      "Texture is the surface quality that can be seen or felt.",
      [
        "Compare smooth, rough and raised surfaces.",
        "Choose texture suitable for the design.",
        "Combine textures thoughtfully.",
      ],
      "texture",
    ],
    [
      "Pattern & Repetition",
      "Design element",
      "Repeating motifs create rhythm and continuity across fabric.",
      [
        "Create a clear motif.",
        "Choose a repeat arrangement.",
        "Test spacing and alignment.",
      ],
      "patternandrepetition",
    ],
    [
      "Balance & Proportion",
      "Design principle",
      "Balance and proportion help design elements feel organized and harmonious.",
      [
        "Choose a focal point.",
        "Distribute visual weight.",
        "Review the scale of each motif.",
      ],
      "balance",
    ],
  ],
  techniques: [
    [
      "Tie-dye",
      "Resist dyeing",
      "Fabric is tied, folded or bound before dye is applied to create patterns.",
      [
        "Wash and dampen fabric if required.",
        "Fold, twist or bind with ties or bands.",
        "Apply dye according to product directions.",
        "Rinse, remove ties and dry as directed.",
      ],
      "tie-dyeelementdesign",
    ],
    [
      "Embroidery",
      "Decorative stitching",
      "Needle and thread create decorative designs on a fabric surface.",
      [
        "Transfer a design to fabric.",
        "Secure fabric in an embroidery hoop.",
        "Choose thread and stitch type.",
        "Work carefully and secure thread ends.",
      ],
      "embroided",
    ],
    [
      "Appliqué",
      "Fabric application",
      "Fabric shapes are attached to a base fabric to create motifs and layered designs.",
      [
        "Prepare and cut motif shapes.",
        "Arrange shapes on the base fabric.",
        "Secure edges with suitable stitches.",
        "Press carefully after finishing.",
      ],
      "applique",
    ],
    [
      "Fabric Painting",
      "Surface decoration",
      "Textile paints add illustrations, color fields and motifs to fabric.",
      [
        "Pre-wash fabric if paint instructions require it.",
        "Place a protective layer under the fabric.",
        "Apply textile paint with suitable tools.",
        "Allow to dry and heat-set if directed.",
      ],
      "fabricpainting",
    ],
    [
      "Weaving",
      "Interlacing",
      "Warp and weft yarns interlace to form a woven textile.",
      [
        "Prepare warp yarns under even tension.",
        "Pass weft yarn across the warp.",
        "Pack rows evenly.",
        "Secure and finish the woven edges.",
      ],
      "weaving",
    ],
    [
      "Block Printing",
      "Printing",
      "A carved or shaped block transfers a repeated motif onto fabric.",
      [
        "Prepare clean, flat fabric.",
        "Apply textile ink evenly to the block.",
        "Press the block onto the fabric.",
        "Repeat with careful spacing and allow to dry.",
      ],
      "blockprinting",
    ],
  ],
};
function card(item, kind) {
  const img = item[item.length - 1];
  return `<button class="guide-card" data-kind="${kind}" data-title="${item[0]}"><img loading="lazy" src="${image(img)}" alt="${item[0]}"><div class="guide-copy"><small>${item[1]}</small><h3>${item[0]}</h3><p>${item[2]}</p><b>OPEN LEARNING GUIDE ↗</b></div></button>`;
}
function renderCards() {
  $("#fabricGrid").innerHTML = guides.fabrics
    .map((x) => card(x, "fabrics"))
    .join("");
  $("#toolsGrid").innerHTML = guides.tools
    .map((x) => card(x, "tools"))
    .join("");
  $("#careGrid").innerHTML = guides.care.map((x) => card(x, "care")).join("");
  $("#garmentGrid").innerHTML = guides.garment
    .map((x) => card(x, "garment"))
    .join("");
  $("#designGrid").innerHTML = guides.design
    .map((x) => card(x, "design"))
    .join("");
  $("#techniqueGrid").innerHTML = guides.techniques
    .map((x) => card(x, "techniques"))
    .join("");
}
function buildTopicReading(kind, item) {
  const [name, category, desc, steps] = item;
  const stepList = Array.isArray(steps) ? steps : [];
  const examples = stepList.slice(0, 3).join(" ");
  const lessons = {
    fabrics: `The fabric called ${name} has its own qualities that affect comfort, appearance, performance, and care. ${desc} When selecting this material, examine its surface, weight, drape, strength, and how it feels against the skin. Think about the purpose of the finished item before choosing it. A garment for warm weather may need airflow, while work clothing may need strength and easy maintenance. Compare a small sample with other materials instead of relying on appearance alone.\n\nIn sewing, the behavior of ${name} influences how it should be prepared and handled. Check the grain or direction of the surface, look for flaws, and follow suitable cutting and pressing methods. If the material may shrink or change during washing, prepare it before cutting when appropriate. Use a scrap to test the needle, thread, marking tool, and iron setting. These simple checks can prevent damage to the main fabric.\n\n${name} can be considered for projects where its properties match the design. Notice whether it stretches, wrinkles, absorbs moisture, holds its shape, or needs special care. Record these observations in a fabric notebook. Learning to identify materials helps students make thoughtful choices, reduce waste, and create garments that are comfortable and useful.`,
    tools: `${name} is an important ${category.toLowerCase()} used during sewing and garment-making activities. ${desc} Understanding its purpose helps learners choose the correct equipment for each task. Before beginning, inspect the tool for damage, make sure the work area is clear, and gather the other materials needed. Using the correct tool can improve accuracy, save time, and protect both the fabric and the person working.\n\nTo use ${name} effectively, follow the recommended working method and handle it with care. ${examples} Keep the tool in a suitable condition and avoid using it for a purpose it was not designed to perform. Sharp or pointed parts should be handled slowly and kept away from the edge of the table. When working with a machine or heated equipment, follow its instructions and switch it off when maintenance is needed.\n\nAfter the activity, clean the tool if necessary and return it to its assigned storage place. Check it before the next use so that problems can be noticed early. Practicing safe handling and proper storage helps extend the tool's useful life. Knowing what ${name} does also helps students work independently and complete sewing projects more neatly.`,
    care: `${name} is one part of caring for clothing and keeping garments useful for longer. ${desc} The correct method depends on the fabric, color, construction, and instructions on the garment care label. Before starting, inspect the item and check for loose buttons, open seams, delicate decorations, or stains that may need special attention. Sorting clothing according to color and material can also help prevent avoidable damage.\n\nA careful routine makes this task more effective. ${examples} Avoid using excessive force, heat, detergent, or chemicals because these may weaken fibers or change the garment's shape. When unsure about a method, test it on a hidden area or choose a gentler option. Give special attention to delicate fabrics and follow product directions. Good clothing care is not simply about appearance; it also protects comfort, fit, and fabric quality.\n\nAfter completing the task, inspect the garment and allow it to become fully clean, dry, or properly finished before wearing or storing it. Regular maintenance can reduce waste and delay the need to replace clothing. By learning how ${name.toLowerCase()} works, students can make responsible decisions and develop habits that keep their clothes in good condition.`,
    garment: `${name} is an important stage in garment construction. ${desc} Each stage connects with the work completed before it, so careful planning helps prevent mistakes later. Prepare the required materials, read the instructions, and check that the work area is organized. Accuracy matters because a small error at an early stage can affect the fit, shape, or finish of the completed garment.\n\nDuring ${name.toLowerCase()}, work in an orderly sequence and check each result before moving forward. ${examples} Use suitable tools and materials for the fabric being handled. Keep measurements and markings clear, handle fabric without stretching it unnecessarily, and follow safe practices when using scissors, pins, needles, or a sewing machine. If something does not match the plan, pause and correct it rather than continuing with an error.\n\nWhen this stage is complete, review the work for accuracy, neatness, and suitability for the garment. Compare the result with the design and instructions. Good construction depends on patience and checking, not only on sewing quickly. Understanding the purpose of ${name.toLowerCase()} helps learners see how individual tasks contribute to a wearable, comfortable, and well-finished garment.`,
    design: `${name} is a design element or principle that helps shape the appearance of cloth and textile products. ${desc} Designers use it to communicate an idea and guide the viewer's attention. Before creating a design, decide what the fabric will be used for and who may use the finished item. Consider the size of the design, the colors available, the texture of the fabric, and how the different parts will work together.\n\nExplore ${name.toLowerCase()} by making simple sketches and arranging ideas in more than one way. Observe how it appears on a small sample and how it changes when the scale, spacing, direction, or color is adjusted. A design that looks attractive on paper may appear different when transferred to fabric. Test the plan on a scrap first, especially when using paint, dye, printing materials, or decorative stitching.\n\nEvaluate the sample by asking whether the design is clear, balanced, and suitable for its purpose. Make changes when details are difficult to see or the arrangement feels crowded. Keep notes about the choices you made so you can repeat or improve the result. Studying ${name.toLowerCase()} develops observation, creativity, and the ability to explain why a textile design works.`,
    techniques: `${name} is a textile technique used to change the appearance or structure of fabric. ${desc} It can be used to create decoration, add personal style, or produce a useful textile effect. Before beginning, choose a fabric that is suitable for the method and collect the tools and materials listed in the instructions. Protect the work surface and test the technique on a small fabric sample.\n\nThe process requires planning and careful application. ${examples} Work patiently and keep the result consistent across the fabric. Follow directions for dyes, paints, thread, adhesives, or other materials, including any drying or setting time. Avoid rushing because uneven application or poor preparation may affect the final appearance. Keep sharp tools safely positioned and clean spills before they spread.\n\nWhen the sample is complete, inspect both sides of the fabric. Check whether the design is neat, secure, and suitable for its intended use. Consider how the finished textile should be washed or stored so the decoration remains in good condition. Practicing ${name.toLowerCase()} helps learners develop hand skills, creativity, and confidence. Recording the steps and results also makes it easier to improve future projects.`,
  };
  const raw = lessons[kind] || lessons.techniques;
  const words = raw.replace(/\s+/g, " ").trim().split(" ").slice(0, 200);
  let article = words.join(" ").replace(/[.,;:]?$/, ".");
  return `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE </span><h2>${name}: Reading and Understanding</h2><p>${article}</p><h3>Think and apply</h3><ul><li>What is the main purpose of ${name.toLowerCase()}?</li><li>Which qualities, materials, or steps should you consider when working with this topic?</li><li>How can you apply what you learned in a sewing or textile project?</li></ul></section>`;
}

function openGuide(kind, title) {
  const item = guides[kind]?.find((x) => x[0] === title);
  if (!item) return;
  const [name, category, desc, steps] = item;
  const img = item[item.length - 1];
  // Add your YouTube video IDs below. Example: "Fabric scissors": "dQw4w9WgXcQ"
  // The ID is the part after "youtu.be/" or after "v=" in a YouTube URL.
  const youtubeVideoIds = {
    tools: {
      "Fabric scissors": "jFWbWTiPSi8",
      "Measuring tape": "t3XH9jUwLnw",
      "Straight pins & pincushion": "O6w6ymzXDeU",
      "Hand-sewing needles": "7mDW6BycLtk",
      "Fabric marking tool": "RL5S1b916vo",
      "Sewing machine": "WfLep31Icz0",
      "Steam iron": "J0MBgZwPLB8",
      "Ruler & tailor's square": "eMGJidYRWGE",
      "Seam ripper": "ZH7o8mNLYjQ",
      Thimble: "ZRsmnocQkBc",
    },
    care: {
      "Washing Clothes": "xEXLUc7-W0g",
      "Drying Clothes": "h-sKgUFYG-4",
      "Ironing & Pressing": "MSr04jhuTes",
      "Clothing Storage": "pRhRHknDEs0",
      "Stain Removal": "CHzLckkSATI",
      "Mending & Clothing Repair": "CFhsftQzugo",
    },
  };

  const youtubeId = youtubeVideoIds[kind]?.[name]?.trim() || "";
  const validYoutubeId = /^[a-zA-Z0-9_-]{11}$/.test(youtubeId);
  const video = `<section class="detail-box video-learning">
    <span class="eyebrow">WATCH & LEARN</span>
    <h2>YouTube Video: ${name}</h2>
    ${
      validYoutubeId
        ? `<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${youtubeId}" title="YouTube video: ${name}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`
        : `<div class="video-placeholder"><strong>YouTube video coming soon</strong><p>Add the YouTube ID for this lesson in <code>js/main.js</code>, inside <code>youtubeVideoIds</code>.</p></div>`
    }<p class="video-source"><strong>YouTube ID:</strong> <code>${validYoutubeId ? youtubeId : "Not added yet"}</code></p>
  </section>`;
  const readingText = {
    tools: `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE</span><h2>Choosing, using, and caring for sewing tools</h2><p>Sewing tools help a maker complete each stage of garment construction accurately and safely. Measuring tools, such as a tape measure and ruler, are used to obtain body and pattern measurements. Marking tools transfer darts, seam lines, hems, and other construction guides onto fabric. Cutting tools prepare fabric pieces, while needles, pins, and sewing machines help hold and join materials. Pressing equipment, including an iron, shapes seams and improves the appearance of a finished project. Each tool has a specific purpose, so choosing the correct one can save time and prevent damage to the fabric.</p><p>Before beginning an activity, prepare a clean and well-lit work area. Check that scissors are sharp, machine parts are in good condition, and measuring tools are easy to read. Test marking materials on a small fabric scrap to make sure marks can be removed. Keep pins and needles in a pincushion or suitable container instead of leaving them on a table or floor. When cutting, direct blades away from the body and use fabric shears only for textiles. Follow the sewing machine manual, keep fingers clear of the needle, and switch the machine off before changing the needle or performing maintenance. After working, clean and return every tool to its assigned storage place.</p><p>Good tool care includes wiping equipment after use, keeping metal parts dry, protecting sharp edges, and reporting damaged tools. Practicing these habits builds confidence, supports accurate work, and helps prevent accidents. As you study each tool, connect its purpose to a construction task and explain why safe handling matters.</p><h3>Think and apply</h3><ul><li>Which tool is best suited to measuring, marking, cutting, stitching, or pressing?</li><li>What safety habit should you follow when handling sharp tools?</li><li>How can proper cleaning and storage extend a tool’s useful life?</li></ul></section>`,
    care: `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE</span><h2>Understanding clothing care and maintenance</h2><p>Clothing care is the routine of cleaning, drying, pressing, storing, and repairing garments so they remain comfortable and presentable for a longer time. Begin by reading the care label attached to the garment. The label may show whether an item can be washed by machine or by hand, the recommended water temperature, whether bleaching is allowed, and how the garment should be dried and ironed. These instructions matter because fibers and fabric constructions respond differently to water, detergent, friction, and heat. When a label is missing or unclear, inspect the fabric and seams and choose a gentle method. Test a cleaning product on a hidden area before applying it to a visible part of the garment.</p><p>Before washing, empty pockets, close zippers, fasten hooks, and separate light-colored clothing from dark or strongly colored items. Sort garments by fabric weight and care needs as well. Use the correct amount of detergent and avoid overloading the washer because clothes need room to move and rinse. For hand washing, dissolve detergent in water, gently move the garment through the solution, rinse thoroughly, and avoid twisting delicate fabrics. After washing, follow the label when choosing line drying, flat drying, or machine drying. Reshape damp garments when needed and use a suitable ironing temperature, placing a pressing cloth over delicate materials if appropriate.</p><p>Clothing maintenance also includes treating stains promptly, sewing loose buttons, repairing small openings, and storing clean, completely dry garments in a ventilated space. Fold heavy knitwear to prevent stretching and hang garments that are designed to keep their shape. Regular care protects fabric quality, reduces avoidable waste, and helps clothing remain useful. Always consider the garment’s material and instructions before choosing a care method.</p><h3>Think and apply</h3><ul><li>Why should you read the care label before washing a garment?</li><li>How does sorting clothing help prevent damage or color transfer?</li><li>What repair can you do when a button becomes loose?</li></ul></section>`,
    fabrics: `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE</span><h2>Understanding fabric properties and uses</h2><p>Fabric is the material used to make clothing and many household textile products. To select a suitable fabric, learners should examine its fiber content, construction, weight, texture, drape, absorbency, strength, and care requirements. Fibers may come from natural sources, such as plants and animals, or be manufactured through industrial processes. Cotton is commonly valued for softness and absorbency, while linen is known for its crisp feel and breathability. Wool provides warmth, silk has a smooth surface and fluid drape, and polyester is often selected for wrinkle resistance and quick drying. Blended fabrics combine fibers to balance useful properties, but the final behavior depends on the blend and fabric construction.</p><p>Fabric construction also affects performance. Woven fabrics are made by interlacing yarns and often have a stable structure. Knitted fabrics are formed from loops and may stretch more easily. Nonwoven materials are produced by bonding or entangling fibers. When examining a sample, feel its surface, observe how it falls when held, and gently test its stretch and recovery without pulling too hard. Consider the purpose of the finished item: a uniform may need durability and easy care, while a warm garment may require insulation. A lightweight fabric may suit a loose blouse but may not provide enough structure for a tailored jacket.</p><p>Care requirements should be considered before purchasing or cutting fabric. Some materials shrink, fade, wrinkle, or react to heat and chemicals. Read the fabric information, prewash when appropriate, and test pressing or marking methods on a scrap. Careful selection helps reduce mistakes, improve comfort, and make a project more successful. Record the fabric name and its important properties so you can explain why it is suitable for a design.</p><h3>Think and apply</h3><ul><li>Which fabric property is most important for the garment you plan to make?</li><li>How can fiber content influence washing and ironing?</li><li>Why should you test a fabric before cutting the full project?</li></ul></section>`,
    garment: `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE</span><h2>From preparation to garment finishing</h2><p>Garment construction is an organized process that transforms fabric into a wearable item. A successful project begins with understanding the design, identifying the intended user, selecting suitable materials, and taking accurate body measurements. Measurements guide pattern selection and adjustments. Before cutting, examine the pattern pieces, grainline markings, notches, seam allowances, and layout instructions. Arrange the pattern efficiently while keeping the fabric grain correctly aligned. Pin or weight the pattern securely, then cut carefully with suitable fabric shears. Accurate preparation helps prevent pieces from becoming uneven or incorrectly sized.</p><p>After cutting, transfer important construction marks and organize the pieces in the order they will be joined. Follow the construction sequence: prepare details such as pockets or darts, join related sections, sew seams, finish raw edges, attach closures, and complete hems. Use a suitable stitch length and thread for the fabric. Test the machine settings on a scrap before sewing the actual garment. Keep seam allowances consistent and remove pins before they reach the machine needle. Press seams during construction because pressing helps them lie flat and supports the garment’s shape. Pressing is different from sliding an iron back and forth; use controlled movements and the appropriate heat setting.</p><p>Finishing includes checking fit, comfort, seam strength, hems, fasteners, and loose threads. Try the garment on when possible and make careful adjustments rather than forcing a poor fit. Review the finished item from the inside and outside. A neat garment is not only attractive; it should also allow movement and serve its intended purpose. By planning each stage, working safely, and checking quality as you go, learners can develop reliable construction skills and identify areas for improvement in their next project.</p><h3>Think and apply</h3><ul><li>Why should measurements and pattern markings be checked before cutting?</li><li>How does pressing during construction improve the result?</li><li>What details should be inspected during the final quality check?</li></ul></section>`,
    design: `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE</span><h2>Planning and developing a textile design</h2><p>Textile design is the process of planning visual elements and applying them to fabric or other textile surfaces. A design may be created for clothing, accessories, household products, or decorative projects. Before starting, identify the purpose of the item and the people who may use it. Gather ideas from shapes, nature, local patterns, architecture, and everyday objects, then make sketches to explore different arrangements. The basic elements of design include line, shape, color, texture, and space. These elements are organized through principles such as balance, rhythm, contrast, emphasis, proportion, and repetition. Understanding these ideas helps a designer create a pattern that looks intentional rather than random.</p><p>Color can communicate mood and make certain parts of a design stand out. Repeated shapes can form a regular pattern, while changes in scale or spacing can create variety. Texture may be visual, such as a printed effect, or physical, such as embroidery and raised embellishment. When choosing a technique, consider the fabric surface, available materials, time, cost, and care requirements. Drawing a small sample is an important step because the result on fabric may look different from the sketch. Test the colors, spacing, tools, and application method on a scrap before decorating the final piece.</p><p>Work carefully and follow the instructions for paints, dyes, adhesives, or other products. Protect the work surface, allow finishes to dry or set fully, and check whether the design can tolerate the intended washing method. Evaluate the completed sample by asking whether it suits the item, whether the pattern is clear, and whether the materials are securely applied. Keep notes about the materials and steps used. Reflection helps you identify what worked well and what you would change in another design.</p><h3>Think and apply</h3><ul><li>Which design element is most noticeable in your sample?</li><li>How can repetition or contrast change the appearance of a pattern?</li><li>Why is it useful to test a design on a fabric scrap first?</li></ul></section>`,
    techniques: `<section class="detail-box reading-module"><span class="eyebrow">READING MODULE</span><h2>Learning textile techniques through practice</h2><p>Textile techniques are methods used to construct, decorate, or improve fabric and finished products. Examples include hand stitching, machine stitching, hemming, patching, embroidery, fabric painting, printing, and simple embellishment. Each technique has a purpose and requires suitable materials. A hand-sewing needle and thread may be enough for a small repair, while a sewing machine is useful for longer seams. Decorative methods require attention to the fabric surface and the product instructions for paints, dyes, or adhesives. Before choosing a technique, consider the fabric weight, weave or knit, intended use, durability, and how the finished item will be cleaned.</p><p>Practice begins with preparation. Read the instructions, gather tools, measure the work area, and make a sample using a fabric scrap. For stitching, practice keeping the stitch length and tension consistent. For hemming, fold and press the fabric evenly before sewing. For patching, select a patch that covers the damaged area and secure its edges so they do not lift during use. For printing or painting, plan the design placement and test the color and application method. Keep the work surface protected and allow the material to dry or set for the recommended time.</p><p>Good technique depends on patience, safety, and evaluation. Keep fingers away from sharp tools and machine needles, use tools only for their intended purpose, and store them after the activity. Inspect the back and front of the work for loose threads, uneven edges, stains, or weak attachments. Ask whether the technique improves the appearance or function of the textile and whether it will remain secure during normal use. Record challenges and solutions in a learning journal. Repeated practice develops control and confidence, while reflection helps learners choose better methods for future projects.</p><h3>Think and apply</h3><ul><li>Which technique best suits a small tear, a hem, or a decorative pattern?</li><li>Why should you create a sample before working on the final textile?</li><li>How will you check whether your technique is neat and durable?</li></ul></section>`,
  };
  const reading = buildTopicReading(kind, item);
  $("#detailView").hidden = false;
  document.body.classList.add("guide-open");
  $("#detailView").scrollTop = 0;
  $("#detailView").innerHTML =
    `<div class="detail-shell"><button class="back-btn" id="detailBack">← Back to ${kind === "tools" ? "Sewing Tools" : kind === "care" ? "Clothing Care" : kind === "garment" ? "Garment Construction" : kind === "design" || kind === "techniques" ? "Cloth Design" : "Fabrics"}</button><div class="detail-hero"><div><span class="eyebrow">${category.toUpperCase()} • LEARNING GUIDE</span><h1>${name}</h1><p>${desc}</p><div class="detail-box"><h3>Purpose and key points</h3><ul>${steps
      .slice(0, 3)
      .map((s) => `<li>${s}</li>`)
      .join(
        "",
      )}</ul></div></div><img src="${image(img)}" alt="${name}"></div><div class="detail-columns"><div class="detail-box"><span class="eyebrow">PRACTICAL LEARNING</span><h2>Step-by-step guide</h2><ol class="detail-steps">${steps.map((s) => `<li>${s}</li>`).join("")}</ol></div><div class="detail-box"><span class="eyebrow">REMEMBER</span><h2>Good practice</h2><p>${kind === "care" ? "Always read and follow the garment care label. Choose gentle methods when you are unsure." : "Prepare your materials, work carefully, follow safety guidance, and review your work before finishing."}</p><p>Use the guide as a starting point and follow equipment or product instructions when applicable.</p></div></div>${reading}${["tools", "care"].includes(kind) ? video : ""}<button class="back-btn" id="detailBackBottom">← Back to topic list</button></div>`;
  $("#detailBack").onclick = closeGuide;
  $("#detailBackBottom").onclick = closeGuide;
  window.scrollTo(0, 0);
}
function closeGuide() {
  $("#detailView").hidden = true;
  document.body.classList.remove("guide-open");
  $("#detailView").innerHTML = "";
}
renderCards();
document.addEventListener("click", (e) => {
  const c = e.target.closest(".guide-card");
  if (c) openGuide(c.dataset.kind, c.dataset.title);
});
function navigate() {
  const id = location.hash.slice(1) || "home";
  closeGuide();
  $$(".page").forEach((p) => p.classList.toggle("active", p.id === id));
  $$(".nav-link").forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + id),
  );
  closeMobileMenu();
  window.scrollTo(0, 0);
  setupScrollReveal();
}

/* Reveal page content as the learner scrolls down. */
let revealObserver;
function setupScrollReveal() {
  if (revealObserver) revealObserver.disconnect();

  const activePage = $(".page.active");
  if (!activePage) return;

  const targets = activePage.querySelectorAll(
    ".section-head, .intro, .tile, .guide-card, .content-panel, " +
      ".detail-hero, .activity-layout, .school-feature, .adviser-section, " +
      ".team-card, footer",
  );

  targets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 75}ms`);
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );

  targets.forEach((element) => revealObserver.observe(element));
}
const menuToggle = $("#menuToggle");
const navigation = $("#navigation");
function closeMobileMenu() {
  navigation.classList.remove("mobile-open");
  menuToggle.classList.remove("active");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}
menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("mobile-open");
  menuToggle.classList.toggle("active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu",
  );
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMobileMenu();
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760) closeMobileMenu();
});
window.addEventListener("hashchange", navigate);
navigate();
$("#themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "clothed-theme",
    document.body.classList.contains("dark") ? "dark" : "light",
  );
  $("#themeToggle").textContent = document.body.classList.contains("dark")
    ? "☀"
    : "☾";
};
if (localStorage.getItem("clothed-theme") === "dark") {
  document.body.classList.add("dark");
  $("#themeToggle").textContent = "☀";
}
$("#yearNow").textContent = new Date().getFullYear();

/* 30-question randomized quiz */
const questions = [
  [
    "Which natural fiber comes from the cotton plant?",
    ["Cotton", "Polyester", "Nylon", "Acrylic"],
    0,
    "Cotton is a natural plant-based fiber.",
  ],
  [
    "Which fabric is made from flax?",
    ["Silk", "Linen", "Wool", "Denim"],
    1,
    "Linen is produced from flax stem fibers.",
  ],
  [
    "Which fiber is known for its smooth sheen and elegant drape?",
    ["Wool", "Jute", "Silk", "Hemp"],
    2,
    "Silk is valued for its sheen and drape.",
  ],
  [
    "Denim is commonly constructed using which weave?",
    ["Plain", "Twill", "Satin", "Pile"],
    1,
    "Denim is typically a cotton twill fabric.",
  ],
  [
    "Which fiber is synthetic?",
    ["Cotton", "Wool", "Linen", "Polyester"],
    3,
    "Polyester is a manufactured synthetic fiber.",
  ],
  [
    "Which fiber is valued for warmth and insulation?",
    ["Wool", "Linen", "Rayon", "Silk"],
    0,
    "Wool traps air and provides insulation.",
  ],
  [
    "What should be checked before washing a garment?",
    ["Brand name", "Care label", "Price tag", "Pocket size"],
    1,
    "Care labels provide cleaning instructions.",
  ],
  [
    "What is the main purpose of a measuring tape?",
    ["Cutting", "Pressing", "Taking measurements", "Stitching"],
    2,
    "A flexible tape measures body and garment dimensions.",
  ],
  [
    "Which tool is designed to cut fabric?",
    ["Fabric scissors", "Seam ripper", "Pincushion", "Thimble"],
    0,
    "Fabric scissors have blades designed for textiles.",
  ],
  [
    "What is the purpose of straight pins?",
    ["Iron fabric", "Hold layers temporarily", "Measure hems", "Mark color"],
    1,
    "Pins secure layers before stitching.",
  ],
  [
    "Where should loose sewing pins be stored?",
    ["On the floor", "In a pocket", "In a pincushion", "On the machine"],
    2,
    "A pincushion stores pins safely.",
  ],
  [
    "What does a fabric marking tool do?",
    [
      "Dyes fabric permanently",
      "Marks temporary guidelines",
      "Cuts thread",
      "Measures the body",
    ],
    1,
    "Marking tools transfer pattern and construction marks.",
  ],
  [
    "What forms stitches in machine sewing?",
    [
      "Needle and thread",
      "Ruler and chalk",
      "Iron and board",
      "Scissors and pins",
    ],
    0,
    "The machine needle and thread form stitches.",
  ],
  [
    "Why should an iron temperature be checked?",
    [
      "To change fabric color",
      "To avoid heat damage",
      "To shorten sleeves",
      "To remove seams",
    ],
    1,
    "Different fibers tolerate different temperatures.",
  ],
  [
    "What should be done before cutting fabric?",
    [
      "Ignore grainline",
      "Arrange and secure pattern pieces",
      "Wet every fabric",
      "Remove labels",
    ],
    1,
    "Pattern layout and grainline affect the result.",
  ],
  [
    "What is a pattern used for?",
    [
      "Decorating a room",
      "Guiding garment piece shapes",
      "Washing fabric",
      "Sharpening scissors",
    ],
    1,
    "Patterns guide the shapes and dimensions of garment pieces.",
  ],
  [
    "What is a seam allowance?",
    [
      "Extra fabric beyond the seam line",
      "A type of fiber",
      "A washing cycle",
      "A pressing tool",
    ],
    0,
    "Seam allowance is the fabric between stitching and cut edge.",
  ],
  [
    "Why are notches used in patterns?",
    [
      "To align garment pieces",
      "To mark laundry",
      "To sharpen needles",
      "To set iron heat",
    ],
    0,
    "Notches help match corresponding pattern pieces.",
  ],
  [
    "What is pressing in garment construction?",
    [
      "Cutting quickly",
      "Using heat and pressure to shape seams",
      "Dyeing yarn",
      "Measuring a sleeve",
    ],
    1,
    "Pressing shapes seams and garment sections.",
  ],
  [
    "Which is a good method for drying many knitted garments?",
    [
      "Hang while soaking wet",
      "Lay flat to dry",
      "Use maximum heat",
      "Twist tightly",
    ],
    1,
    "Laying knits flat helps prevent stretching.",
  ],
  [
    "Why sort laundry by color?",
    [
      "To increase wrinkles",
      "To reduce color transfer",
      "To change fiber content",
      "To shorten drying",
    ],
    1,
    "Sorting helps prevent dye transfer between garments.",
  ],
  [
    "What should be done before storing clothing?",
    [
      "Store while damp",
      "Clean and dry completely",
      "Leave stains untreated",
      "Fold wet garments",
    ],
    1,
    "Clean, dry clothing is less likely to develop odors or mildew.",
  ],
  [
    "Which is a textile surface decoration technique?",
    ["Tie-dye", "Seam allowance", "Measuring", "Pressing"],
    0,
    "Tie-dye uses binding and dye to create patterns.",
  ],
  [
    "What is embroidery?",
    [
      "Decorative stitching on fabric",
      "Cutting pattern pieces",
      "Washing wool",
      "Measuring a hem",
    ],
    0,
    "Embroidery uses needle and thread to create decoration.",
  ],
  [
    "What is appliqué?",
    [
      "Attaching fabric shapes to a base",
      "A type of ironing",
      "A fiber source",
      "A measuring method",
    ],
    0,
    "Appliqué adds fabric shapes to a background textile.",
  ],
  [
    "What is block printing?",
    [
      "Using a block to transfer a motif",
      "Removing stitches",
      "Drying garments",
      "Drafting a sleeve",
    ],
    0,
    "A printing block transfers ink or dye to fabric.",
  ],
  [
    "What does texture describe in design?",
    ["Surface quality", "Garment size only", "Price", "Fiber origin only"],
    0,
    "Texture is the surface quality that can be seen or felt.",
  ],
  [
    "What does repetition create in textile design?",
    [
      "Rhythm and continuity",
      "Fabric shrinkage",
      "Seam allowance",
      "Color fading",
    ],
    0,
    "Repeated motifs create rhythm and continuity.",
  ],
  [
    "Why is balance important in design?",
    [
      "It organizes visual weight",
      "It changes fiber type",
      "It replaces sewing",
      "It removes wrinkles",
    ],
    0,
    "Balance helps a composition feel organized.",
  ],
  [
    "What is the first useful step in planning a garment?",
    [
      "Choose a suitable design and purpose",
      "Sew immediately",
      "Press the finished item",
      "Store fabric wet",
    ],
    0,
    "Planning identifies the garment purpose, wearer and design.",
  ],
];
let quizOrder = [],
  qIndex = 0,
  score = 0,
  locked = false,
  attempts = JSON.parse(
    localStorage.getItem("clothed-quiz-attempts-v1") || "[]",
  );
function saveProfile() {
  const p = {
    name: $("#studentName").value,
    year: $("#studentYear").value,
    course: $("#studentCourse").value,
  };
  localStorage.setItem("clothed-student-profile-v1", JSON.stringify(p));
}
try {
  const p = JSON.parse(
    localStorage.getItem("clothed-student-profile-v1") || "{}",
  );
  $("#studentName").value = p.name || "";
  $("#studentYear").value = p.year || "";
  $("#studentCourse").value = p.course || "";
} catch {}
["#studentName", "#studentYear", "#studentCourse"].forEach((s) => {
  $(s).addEventListener("change", saveProfile);
  $(s).addEventListener("input", () => {
    $("#profileError").hidden = true;
  });
});
function renderHistory() {
  $("#quizHistory").innerHTML =
    attempts
      .slice()
      .reverse()
      .map(
        (a) =>
          `<div class="history-row">${new Date(a.date).toLocaleString()} — ${a.name || "Student"} • ${a.score}/30 (${Math.round((a.score / 30) * 100)}%) ${a.course || ""}</div>`,
      )
      .join("") || '<p class="muted">No attempts saved yet.</p>';
}
function csvDownload(filename, rows) {
  const csv = rows
    .map((r) =>
      r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
function exportAttempts() {
  csvDownload("clothed-quiz-results.csv", [
    [
      "Date",
      "Name",
      "Year",
      "Course",
      "Score",
      "Total Questions",
      "Percentage",
    ],
    ...attempts.map((a) => [
      a.date,
      a.name,
      a.year,
      a.course,
      a.score,
      30,
      Math.round((a.score / 30) * 100) + "%",
    ]),
  ]);
}
function showQuestion() {
  locked = false;
  const q = questions[quizOrder[qIndex]];
  $("#quizProgress").textContent = `Question ${qIndex + 1} of 30`;
  $("#quizScore").textContent = `Score: ${score}`;
  $("#progressFill").style.width = (qIndex / 30) * 100 + "%";
  $("#questionText").textContent = q[0];
  $("#feedback").textContent = "";
  $("#nextQuestion").disabled = true;
  $("#nextQuestion").textContent =
    qIndex === 29 ? "See results" : "Next question →";
  $("#answerOptions").innerHTML = q[1]
    .map(
      (v, i) =>
        `<button class="answer-option" data-answer="${i}">${String.fromCharCode(65 + i)}. ${v}</button>`,
    )
    .join("");
  $$(".answer-option").forEach(
    (b) =>
      (b.onclick = () => {
        if (locked) return;
        locked = true;
        const n = Number(b.dataset.answer);
        if (n === q[2]) {
          score++;
          b.classList.add("correct");
          $("#feedback").textContent = "Correct! " + q[3];
        } else {
          b.classList.add("wrong");
          $$(".answer-option")[q[2]].classList.add("correct");
          $("#feedback").textContent = "Not quite. " + q[3];
        }
        $("#quizScore").textContent = `Score: ${score}`;
        $("#nextQuestion").disabled = false;
      }),
  );
}
$("#startQuiz").onclick = () => {
  const complete =
    $("#studentName").value.trim() &&
    $("#studentYear").value &&
    $("#studentCourse").value.trim();
  $("#profileError").hidden = Boolean(complete);
  if (!complete) {
    $("#studentName").focus();
    return;
  }
  saveProfile();
  quizOrder = questions.map((_, i) => i).sort(() => Math.random() - 0.5);
  qIndex = 0;
  score = 0;
  $("#quizIntro").hidden = true;
  $("#quizResult").hidden = true;
  $("#quizBox").hidden = false;
  showQuestion();
};
$("#nextQuestion").onclick = () => {
  if (!locked) return;
  if (qIndex < 29) {
    qIndex++;
    showQuestion();
  } else {
    const p = JSON.parse(
      localStorage.getItem("clothed-student-profile-v1") || "{}",
    );
    const quizRecord = {
      ...p,
      score,
      totalQuestions: 30,
      percentage: Math.round((score / 30) * 100),
      date: new Date().toISOString(),
    };
    attempts.push(quizRecord);
    localStorage.setItem("clothed-quiz-attempts-v1", JSON.stringify(attempts));
    $("#quizBox").hidden = true;
    $("#quizResult").hidden = false;
    $("#resultTitle").textContent =
      score >= 24
        ? "Excellent work!"
        : score >= 18
          ? "Good effort!"
          : "Keep practicing!";
    $("#resultText").textContent =
      `You scored ${score} out of 30 (${Math.round((score / 30) * 100)}%). Your result has been saved in this browser.`;
    try {
      getGoogleEndpoint();
      sendToGoogle({
        type: "quiz",
        date: quizRecord.date,
        name: quizRecord.name || "",
        year: quizRecord.year || "",
        course: quizRecord.course || "",
        score: Number(quizRecord.score),
        totalQuestions: Number(quizRecord.totalQuestions),
        percentage: Number(quizRecord.percentage),
      })
        .then(() => {
          $("#resultText").textContent += " The quiz submission was sent to Google. Please check the Quiz Results tab to confirm it was saved.";
        })
        .catch(() => {
          $("#resultText").textContent += " Google Sheets could not be reached; this result is saved only in this browser.";
        });
    } catch (_) {
      $("#resultText").textContent += " Google Sheets is not connected. This result is saved only in this browser.";
    }
    renderHistory();
  }
};
$("#retryQuiz").onclick = () => {
  $("#quizIntro").hidden = false;
  $("#quizResult").hidden = true;
};
$("#exportQuiz").onclick = exportAttempts;
$("#exportHistory").onclick = exportAttempts;
renderHistory();

/* Design activity: image files go to Google Drive; submission details go to Sheets. */
const SUBKEY = "clothed-design-submissions-v1";
let submissions = JSON.parse(localStorage.getItem(SUBKEY) || "[]"),
  imageData = "";
function renderSubmissions() {
  $("#savedDesigns").innerHTML =
    submissions
      .map(
        (s, i) =>
          `<article class="saved-design"><img src="${s.image}" alt="${s.title}"><h3>${s.title}</h3><p>${s.technique} • ${s.name || "Student"}</p><button class="button secondary small" data-remove-design="${i}">Remove</button></article>`,
      )
      .join("") || '<p class="muted">No designs saved on this device yet.</p>';
}
function exportSubmissions() {
  csvDownload("clothed-design-submissions.csv", [
    [
      "Date",
      "Student name",
      "Year",
      "Course",
      "Design title",
      "Technique",
      "Description",
      "Image filename",
    ],
    ...submissions.map((s) => [
      s.date,
      s.name,
      s.year,
      s.course,
      s.title,
      s.technique,
      s.description,
      s.filename,
    ]),
  ]);
}
renderSubmissions();
$("#openSubmission").onclick = () => {
  $("#submissionModal").classList.add("open");
  $("#submissionModal").setAttribute("aria-hidden", "false");
};
$$("[data-close-modal]").forEach(
  (b) =>
    (b.onclick = () => {
      $("#submissionModal").classList.remove("open");
      $("#submissionModal").setAttribute("aria-hidden", "true");
    }),
);
$("#exportDesigns").onclick = exportSubmissions;
$("#designImage").onchange = async (e) => {
  const f = e.target.files[0];
  imageData = "";
  $("#imagePreview").hidden = true;
  if (!f) return;
  if (f.size > 12 * 1024 * 1024) {
    $("#submissionStatus").textContent = "Image exceeds 12 MB.";
    e.target.value = "";
    return;
  }
  try {
    const data = await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(f);
    });
    const img = new Image();
    img.src = data;
    await img.decode();
    const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    imageData = c.toDataURL("image/jpeg", 0.72);
    $("#imagePreview").src = imageData;
    $("#imagePreview").hidden = false;
    $("#submissionStatus").textContent = "Image ready to save.";
  } catch {
    $("#submissionStatus").textContent = "Could not read this image.";
  }
};
$("#submissionForm").onsubmit = async (e) => {
  e.preventDefault();
  if (!imageData) {
    $("#submissionStatus").textContent = "Please choose an image first.";
    return;
  }
  const f = new FormData(e.target),
    s = {
      date: new Date().toISOString(),
      name: f.get("name"),
      year: f.get("year"),
      course: f.get("course"),
      title: f.get("title"),
      technique: f.get("technique"),
      description: f.get("description"),
      filename: $("#designImage").files[0]?.name || "design.jpg",
      image: imageData,
    };
  try {
    try {
      getGoogleEndpoint();
    } catch (_) {
      $("#submissionStatus").textContent =
        "Google Drive is not connected. The administrator must paste the deployed Apps Script Web App URL ending in /exec into js/config.js.";
      return;
    }
    const imageParts = imageData.split(",");
    const imageBase64 = imageParts[1] || "";
    await sendToGoogle({
      type: "design",
      date: s.date,
      name: s.name,
      year: s.year,
      course: s.course,
      title: s.title,
      technique: s.technique,
      description: s.description,
      filename: s.filename,
      mimeType: "image/jpeg",
      imageBase64,
    });
    // Keep a lightweight local preview for this device only.
    submissions.push(s);
    localStorage.setItem(SUBKEY, JSON.stringify(submissions.slice(-6)));
    submissions = submissions.slice(-6);
    renderSubmissions();
    $("#submissionStatus").textContent =
      "Your upload request was sent to Google. Check the Drive folder and Sheet to confirm that it arrived.";
    e.target.reset();
    imageData = "";
    $("#imagePreview").hidden = true;
    setTimeout(() => {
      $("#submissionModal").classList.remove("open");
      $("#submissionModal").setAttribute("aria-hidden", "true");
    }, 900);
  } catch {
    $("#submissionStatus").textContent =
      "The upload could not be sent. Check your internet connection and ask the website administrator to verify the Google Apps Script URL and deployment.";
  }
};
$("#savedDesigns").onclick = (e) => {
  const b = e.target.closest("[data-remove-design]");
  if (!b) return;
  submissions.splice(Number(b.dataset.removeDesign), 1);
  localStorage.setItem(SUBKEY, JSON.stringify(submissions));
  renderSubmissions();
};
/* Nine-member gallery: photos are ordinary local image files in images/team/. */
function renderTeam() {
  $("#teamGallery").innerHTML = Array.from({ length: 9 }, (_, i) => {
    const number = String(i + 1).padStart(2, "0");
    return `<article class="team-card"><div class="team-photo"><img src="images/team/member-${number}.jpg" alt="Team member ${number}" loading="lazy" onerror="this.style.display='none';this.parentElement.classList.add('photo-missing');this.parentElement.textContent='Add images/team/member-${number}.jpg'"></div><h3>${["Jhonmark O. Manaog Lead Researcher", "Angelica Francisco Researcher", "Rizza Mae M. Fernando Researcher", "Naif U. Abundol Researcher", "Christopher Enriquez Researcher", "Sheemielyn I. Torralba Researcher", "Princess S. Bejerano Researcher", "Bryle Earl Delos Reyes Researcher", "Jodelyn Gonzales Researcher"][i]}</h3></article>`;
  }).join("");
}
renderTeam();
$("#teamPrev").onclick = () =>
  $("#teamGallery").scrollBy({ left: -480, behavior: "smooth" });
$("#teamNext").onclick = () =>
  $("#teamGallery").scrollBy({ left: 480, behavior: "smooth" });

/* GridMotion-style textile gallery using local images */
(function initGridMotion() {
  const root = document.getElementById("gridMotion");
  if (!root) return;
  const images = [
    "1.jpg",
    "2.jpg",
    "3.jpg",
    "4.jpg",
    "5.jpg",
    "6.jpg",
    "7.jpg",
    "8.jpg",
    "9.jpg",
    "10.jpg",
    "11.jpg",
    "12.jpg",
    "13.jpg",
    "14.jpg",
    "15.jpg",
    "16.jpg",
  ];
  const base = "images/learning/";
  root.innerHTML = Array.from({ length: 4 }, (_, row) => {
    const subset = images.slice(row * 4, row * 4 + 4);
    const cards = [...subset, ...subset]
      .map(
        (src) =>
          `<div class="grid-motion-tile"><img src="${base}${src}" alt="" loading="lazy" onerror="this.remove()"></div>`,
      )
      .join("");
    return `<div class="grid-motion-row-track ${row % 2 ? "reverse" : ""}" style="grid-row:${row + 1};animation-duration:${20 + row * 3}s">${cards}</div>`;
  }).join("");
  root.addEventListener("pointermove", (e) => {
    const b = root.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    root.style.transform = `translate(${x * 8}px,${y * 8}px)`;
  });
  root.addEventListener("pointerleave", () => (root.style.transform = ""));
})();


/* 10-photo Cloth Design slider: all images are loaded from local files. */
(function initDesignPhotoGallery() {
  const track = document.getElementById("designGalleryTrack");
  if (!track) return;

  // School uniform models.
  const galleryItems = [
    { title: "COLLEGE OF INFORMATION AND COMPUTING SCIENCES", image: "cics.jpg" },
    { title: "COLLEGE OF ARTS HUMANITIES AND SOCIAL SCIENCES", image: "cahss.jpg" },
    { title: "COLLEGE OF TEACHER EDUCATION", image: "cte.jpg" },
    { title: "COLLEGE OF MARITIME EDUCATION", image: "cme.jpg" },
    { title: "COLLEGE ENGINEERING AND TECHNOLOGY", image: "cet.jpg" },
    { title: "SCHOOL OF BUSINESS ADMINISTRATION", image: "sba.jpg" },
    { title: "EXTERNAL PROGRAM DELIVERING UNIT", image: "epdu.jpg" },
    { title: "COLLEGE OF PHYSICAL EDUCATION AND SPORTS", image: "cpes.jpg" },
    { title: "INSTITUTE OF TECHNICAL EDUCATION", image: "ite.jpg" },
    { title: "SENIOR HIGH SCHOOL LAB.", image: "shs.jpg" },
  ];

  // Escape title text so characters such as &, <, and > display safely.
  const escapeGalleryText = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

  track.innerHTML = galleryItems.map((item, index) => {
    const number = String(index + 1).padStart(2, "0");
    const title = escapeGalleryText(item.title);
    const path = `images/design-gallery/${item.image}`;
    return `<article class="design-gallery-slide">
      <div class="design-gallery-image">
        <div class="design-gallery-placeholder">
          <span>PHOTO ${number}</span>
          <small>Add your local photo here</small>
        </div>
        <img src="${path}" alt="${title}" loading="lazy" onload="this.parentElement.classList.add('has-photo')" onerror="this.remove()">
      </div>
      <div class="design-gallery-caption"><span>0${index + 1} / 10</span><h3>${title}</h3></div>
    </article>`;
  }).join("");

  const count = document.getElementById("designGalleryCount");
  const slides = () => [...track.querySelectorAll(".design-gallery-slide")];
  const updateCount = () => {
    const items = slides();
    if (!items.length) return;
    const trackLeft = track.getBoundingClientRect().left;
    const current = items.reduce((best, item, index) => {
      const distance = Math.abs(item.getBoundingClientRect().left - trackLeft);
      return distance < best.distance ? { index, distance } : best;
    }, { index: 0, distance: Infinity }).index;
    count.textContent = `${String(current + 1).padStart(2, "0")} / 10`;
  };
  const move = (direction) => {
    const items = slides();
    if (!items.length) return;
    const trackLeft = track.getBoundingClientRect().left;
    const current = items.reduce((best, item, index) => {
      const distance = Math.abs(item.getBoundingClientRect().left - trackLeft);
      return distance < best.distance ? { index, distance } : best;
    }, { index: 0, distance: Infinity }).index;
    const next = Math.min(items.length - 1, Math.max(0, current + direction));
    items[next].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  document.getElementById("designGalleryPrev").addEventListener("click", () => move(-1));
  document.getElementById("designGalleryNext").addEventListener("click", () => move(1));
  track.addEventListener("scroll", updateCount, { passive: true });
  updateCount();
})();
