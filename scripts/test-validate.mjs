import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateProject } from "./validate.mjs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ssk-validate-"));
const dataDir = path.join(tmp, "data");
const modelsDir = path.join(dataDir, "models");
const filesDir = path.join(tmp, "files");

function baseFixture() {
  return {
    site: {
      title: "Test site",
      tagline: "",
      repo: "owner/repo",
      contact_email: "test@example.com",
      sponsor_url: "https://github.com/sponsors/owner",
      goal: {
        min_usd: 100,
        full_usd: 200,
        raised_usd: 0,
        deadline: "2027-03-31",
      },
      progress_note: "",
      supporters: [],
      upi: { enabled: false },
    },
    index: ["test"],
    models: [
      {
        id: "test",
        name: "Test",
        summary: "A test model.",
        keys: null,
        image: "assets/img/test.webp",
        origin: {
          name: "Owner",
          url: "https://example.com",
          license: "MIT",
        },
        handwired_notes: "None.",
        variants: [
          {
            id: "one",
            name: "One",
            kind: "tented",
            switches: "mx",
            status: "untested",
            summary: "A test variant.",
            bom: [],
            print: null,
            files: [
              {
                id: "case",
                label: "Case",
                role: "case",
                side: "both",
                format: "stl",
                url: "https://example.com/case.stl",
                hosted: false,
                size_kb: 12,
                author: "Owner",
                author_url: "https://example.com",
                license: "MIT",
                license_url: "https://example.com/license",
                source_url: "https://example.com/case",
                redistribution_ok: false,
                modified_by_us: false,
              },
            ],
          },
          {
            id: "two",
            name: "Two",
            kind: "tented",
            switches: "mx",
            status: "wanted",
            summary: "A wanted variant.",
            bom: [],
            print: null,
            files: [],
          },
        ],
      },
    ],
  };
}

function writeFixture(fixture) {
  fs.rmSync(dataDir, { recursive: true, force: true });
  fs.rmSync(filesDir, { recursive: true, force: true });
  fs.mkdirSync(modelsDir, { recursive: true });
  fs.mkdirSync(path.join(filesDir, "test/one"), { recursive: true });

  fs.writeFileSync(path.join(dataDir, "site.json"), JSON.stringify(fixture.site, null, 2));
  fs.writeFileSync(path.join(modelsDir, "index.json"), JSON.stringify(fixture.index, null, 2));
  for (const model of fixture.models) {
    fs.writeFileSync(path.join(modelsDir, `${model.id}.json`), JSON.stringify(model, null, 2));
  }

  fs.writeFileSync(path.join(filesDir, "test/one/case.stl"), "solid test\nendsolid test\n");
}

const cases = [
  {
    name: "invalid JSON",
    corrupt: true,
    mutate() {},
  },
  {
    name: "unknown kind",
    mutate(fixture) {
      fixture.models[0].variants[0].kind = "bogus";
    },
  },
  {
    name: "duplicate model id",
    mutate(fixture) {
      fixture.index = ["test", "test"];
    },
  },
  {
    name: "fixed page name used as model id",
    mutate(fixture) {
      fixture.models[0].id = "about";
      fixture.index = ["about"];
    },
  },
  {
    name: "invalid key count",
    mutate(fixture) {
      fixture.models[0].keys = 0;
    },
  },
  {
    name: "file missing author",
    mutate(fixture) {
      delete fixture.models[0].variants[0].files[0].author;
    },
  },
  {
    name: "file missing license",
    mutate(fixture) {
      delete fixture.models[0].variants[0].files[0].license;
    },
  },
  {
    name: "file missing source_url",
    mutate(fixture) {
      delete fixture.models[0].variants[0].files[0].source_url;
    },
  },
  {
    name: "hosted file without redistribution_ok",
    mutate(fixture) {
      const file = fixture.models[0].variants[0].files[0];
      file.hosted = true;
      file.url = "files/test/one/case.stl";
    },
  },
  {
    name: "hosted file without license_url",
    mutate(fixture) {
      const file = fixture.models[0].variants[0].files[0];
      file.hosted = true;
      file.redistribution_ok = true;
      file.license_url = "";
      file.url = "files/test/one/case.stl";
    },
  },
  {
    name: "hosted file missing from disk",
    mutate(fixture) {
      const file = fixture.models[0].variants[0].files[0];
      file.hosted = true;
      file.redistribution_ok = true;
      file.url = "files/test/one/missing.stl";
    },
  },
  {
    name: "variant with files marked wanted",
    mutate(fixture) {
      fixture.models[0].variants[0].status = "wanted";
    },
  },
  {
    name: "variant without files marked untested",
    mutate(fixture) {
      fixture.models[0].variants[1].status = "untested";
    },
  },
  {
    name: "community_tested without evidence_url",
    mutate(fixture) {
      fixture.models[0].variants[0].status = "community_tested";
    },
  },
  {
    name: "print settings without source",
    mutate(fixture) {
      fixture.models[0].variants[0].print = { layer_height: 0.2 };
    },
  },
  {
    name: "supporter without consent",
    mutate(fixture) {
      fixture.site.supporters = [{ name: "Supporter", url: "", consent: false }];
    },
  },
  {
    name: "aggregator source URL",
    mutate(fixture) {
      fixture.models[0].variants[0].files[0].source_url = "https://www.yeggi.com/q/corne/";
    },
  },
  {
    name: "unknown switches value",
    mutate(fixture) {
      fixture.models[0].variants[0].switches = "bogus";
    },
  },
  {
    name: "unknown status value",
    mutate(fixture) {
      fixture.models[0].variants[0].status = "bogus";
    },
  },
  {
    name: "duplicate variant id",
    mutate(fixture) {
      fixture.models[0].variants[1].id = "one";
    },
  },
  {
    name: "duplicate file id",
    mutate(fixture) {
      const files = fixture.models[0].variants[0].files;
      files.push({ ...files[0] });
    },
  },
  {
    name: "site.json missing a required key",
    mutate(fixture) {
      delete fixture.site.upi;
    },
  },
];

let failures = 0;

try {
  writeFixture(baseFixture());
  const valid = validateProject(tmp);
  if (valid.errors.length > 0) {
    failures += 1;
    console.error("FAIL - valid fixture was rejected:");
    for (const error of valid.errors) {
      console.error(`  ${error}`);
    }
  } else {
    console.log("ok - valid fixture passes");
  }

  if (!valid.warnings.some((warning) => warning.includes("image not found"))) {
    failures += 1;
    console.error("FAIL - missing model image did not produce a warning");
  } else {
    console.log("ok - missing model image is a warning");
  }

  const variantImageFixture = baseFixture();
  variantImageFixture.models[0].variants[0].image = "assets/img/variant.webp";
  writeFixture(variantImageFixture);
  const variantImageResult = validateProject(tmp);
  if (!variantImageResult.warnings.some((warning) => warning.includes("variant image not found"))) {
    failures += 1;
    console.error("FAIL - missing variant image did not produce a warning");
  } else {
    console.log("ok - missing variant image is a warning");
  }

  for (const testCase of cases) {
    const fixture = baseFixture();
    testCase.mutate(fixture);
    writeFixture(fixture);

    if (testCase.corrupt) {
      fs.writeFileSync(path.join(modelsDir, "test.json"), "{ broken");
    }

    const result = validateProject(tmp);
    if (result.errors.length === 0) {
      failures += 1;
      console.error(`FAIL - validator accepted: ${testCase.name}`);
    } else {
      console.log(`ok - rejected: ${testCase.name}`);
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`\n${failures} validator test(s) failed.`);
  process.exitCode = 1;
} else {
  console.log(`\nAll ${cases.length} broken samples were rejected.`);
}
