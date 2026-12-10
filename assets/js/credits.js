import { models, accessories, isTodo, emptyState } from "./shell.js?v=2";

const filesHost = document.getElementById("credits-files");
const librariesHost = document.getElementById("credits-libraries");

const LIBRARIES = [
  {
    name: "three",
    version: "0.160.0",
    license: "MIT",
    source: "https://registry.npmjs.org/three/-/three-0.160.0.tgz",
    licenseFile: "../assets/vendor/three/0.160.0/LICENSE",
  },
  {
    name: "marked",
    version: "12.0.2",
    license: "MIT",
    source: "https://registry.npmjs.org/marked/-/marked-12.0.2.tgz",
    licenseFile: "../assets/vendor/marked/12.0.2/LICENSE.md",
  },
];

function inlineEmpty(text) {
  const span = document.createElement("span");
  span.className = "empty-inline";
  span.textContent = text;
  return span;
}

function linkOrText(url, text) {
  if (isTodo(url)) {
    return null;
  }
  const link = document.createElement("a");
  link.href = url;
  link.textContent = text;
  return link;
}

function renderFile(file) {
  const item = document.createElement("li");
  item.className = "credit-row";

  const label = document.createElement("p");
  label.className = "credit-file";
  label.textContent = file.label || "File";
  item.append(label);

  const credit = document.createElement("p");
  credit.className = "file-credit";
  credit.append(document.createTextNode("By "));

  const author = linkOrText(file.author_url, file.author);
  if (isTodo(file.author)) {
    credit.append(inlineEmpty("Author not added yet"));
  } else if (author) {
    credit.append(author);
  } else {
    credit.append(document.createTextNode(file.author));
  }

  if (file.modified_by_us === true) {
    credit.append(document.createTextNode(". Modified by kathiravanbtm"));
  }

  credit.append(document.createTextNode(". License: "));
  const license = linkOrText(file.license_url, file.license);
  if (isTodo(file.license)) {
    credit.append(inlineEmpty("License not added yet"));
  } else if (license) {
    credit.append(license);
  } else {
    credit.append(document.createTextNode(file.license));
  }

  credit.append(document.createTextNode(". "));
  const source = linkOrText(file.source_url, "Source");
  if (source) {
    credit.append(source);
  } else {
    credit.append(inlineEmpty("Source not added yet"));
  }

  credit.append(
    document.createTextNode(
      file.hosted ? ". Hosted copy." : ". Linked to the original listing.",
    ),
  );

  item.append(credit);
  return item;
}

function renderFiles() {
  if (!filesHost) {
    return;
  }

  let total = 0;

  for (const model of models) {
    for (const variant of model.variants || []) {
      const files = variant.files || [];
      if (files.length === 0) {
        continue;
      }

      const heading = document.createElement("h3");
      heading.textContent = `${model.name}: ${variant.name}`;
      const list = document.createElement("ul");
      list.className = "credit-list";

      for (const file of files) {
        list.append(renderFile(file));
        total += 1;
      }

      filesHost.append(heading, list);
    }
  }

  if (accessories.length > 0) {
    const heading = document.createElement("h3");
    heading.textContent = "Accessories";
    const list = document.createElement("ul");
    list.className = "credit-list";
    for (const file of accessories) {
      list.append(renderFile(file));
      total += 1;
    }
    filesHost.append(heading, list);
  }

  if (total === 0) {
    filesHost.append(emptyState("No file entries are listed yet."));
  }
}

function renderLibraries() {
  if (!librariesHost) {
    return;
  }

  for (const library of LIBRARIES) {
    const item = document.createElement("li");
    item.className = "credit-row";

    const name = document.createElement("p");
    name.className = "credit-file";
    name.textContent = `${library.name} ${library.version}`;
    item.append(name);

    const credit = document.createElement("p");
    credit.className = "file-credit";

    const source = document.createElement("a");
    source.href = library.source;
    source.textContent = "Source";
    credit.append(document.createTextNode(`License: ${library.license}. `), source);

    const licenseLink = document.createElement("a");
    licenseLink.href = library.licenseFile;
    licenseLink.textContent = "License text";
    credit.append(document.createTextNode(" "), licenseLink);

    item.append(credit);
    librariesHost.append(item);
  }
}

renderFiles();
renderLibraries();
