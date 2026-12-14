Promise.all(images.map((im) => im.decode())).then(() => {
  setupAudio();
  previewsFromScenes();
  start(0);
  requestAnimationFrame(frame);
});
