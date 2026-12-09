function formatSize(sizeKb) {
  return Number.isFinite(sizeKb) ? `${sizeKb} KB` : "Size not set";
}

function createMessage(className, text) {
  const paragraph = document.createElement("p");
  paragraph.className = className;
  paragraph.textContent = text;
  return paragraph;
}

export function mountViewer(host, file, options = {}) {
  const { autoLoad = false, sourceUrl = "" } = options;

  let sceneController = null;
  let disposed = false;

  host.replaceChildren();

  const toolbar = document.createElement("div");
  toolbar.className = "viewer-toolbar";

  const meta = document.createElement("span");
  meta.className = "viewer-meta";
  meta.textContent = `${file.format ? file.format.toUpperCase() : "File"}, ${formatSize(file.size_kb)}`;

  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "viewer-button";
  reset.textContent = "Reset view";
  reset.disabled = true;

  const views = document.createElement("div");
  views.className = "viewer-views";
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", "Set camera view");

  const viewButtons = new Map();
  for (const view of ["top", "bottom", "left", "right", "front", "back"]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "viewer-button";
    button.textContent = view[0].toUpperCase() + view.slice(1);
    button.setAttribute("aria-label", `${button.textContent} view`);
    button.disabled = true;
    button.addEventListener("click", () => {
      sceneController?.setView(view);
    });
    viewButtons.set(view, button);
    views.append(button);
  }

  toolbar.append(meta, reset, views);

  const stage = document.createElement("div");
  stage.className = "viewer-stage";

  const placeholder = document.createElement("div");
  placeholder.className = "viewer-placeholder";

  const loadButton = document.createElement("button");
  loadButton.type = "button";
  loadButton.className = "viewer-button viewer-load";
  loadButton.textContent = "Load 3D preview";
  placeholder.append(
    createMessage("viewer-hint", "The preview loads when you ask for it."),
    loadButton,
  );

  const status = document.createElement("p");
  status.className = "viewer-status";
  status.setAttribute("aria-live", "polite");

  const dims = document.createElement("p");
  dims.className = "viewer-dims";
  dims.textContent = "Dimensions appear after the file loads.";

  const alternative = document.createElement("p");
  alternative.className = "viewer-alt";
  alternative.textContent = `No 3D preview is loaded for ${file.label}.`;

  host.append(toolbar, stage, status, dims, alternative);
  stage.append(placeholder);

  function fail(message) {
    if (disposed) {
      return;
    }
    placeholder.replaceChildren(createMessage("viewer-error", message));
    if (sourceUrl) {
      const link = document.createElement("a");
      link.href = sourceUrl;
      link.textContent = "Open the original source";
      placeholder.append(link);
    } else {
      placeholder.append(
        createMessage("viewer-error", "No source link is recorded for this file."),
      );
    }
    placeholder.hidden = false;
    status.textContent = "The preview did not load.";
    loadButton.hidden = true;
    reset.disabled = true;
    for (const button of viewButtons.values()) {
      button.disabled = true;
    }
    alternative.textContent = `The 3D preview of ${file.label} did not load.`;
  }

  function load() {
    if (disposed || sceneController) {
      return;
    }
    loadButton.disabled = true;
    loadButton.hidden = true;
    placeholder.replaceChildren(createMessage("viewer-hint", "Loading preview..."));
    status.textContent = "Loading preview.";

    import("./viewer-scene.js?v=2")
      .then(({ createScene }) => {
        if (disposed) {
          return;
        }
        sceneController = createScene({
          stage,
          file,
          onLoaded(size) {
            if (disposed) {
              return;
            }
            placeholder.hidden = true;
            dims.textContent = `${size.x} x ${size.y} x ${size.z} mm (STL units treated as millimetres)`;
            alternative.textContent = `3D preview of ${file.label}. Dimensions ${size.x} by ${size.y} by ${size.z} millimetres. Drag to orbit, scroll to zoom.`;
            status.textContent = "Preview loaded.";
            reset.disabled = false;
            for (const button of viewButtons.values()) {
              button.disabled = false;
            }
          },
          onError(message) {
            fail(message);
          },
        });
      })
      .catch((error) => {
        console.error(error);
        fail("The preview could not load because the viewer files are unavailable.");
      });
  }

  function resetView() {
    sceneController?.reset();
  }

  loadButton.addEventListener("click", load);
  reset.addEventListener("click", resetView);

  if (autoLoad) {
    load();
  }

  return {
    destroy() {
      disposed = true;
      sceneController?.destroy();
      sceneController = null;
      host.replaceChildren();
    },
  };
}
