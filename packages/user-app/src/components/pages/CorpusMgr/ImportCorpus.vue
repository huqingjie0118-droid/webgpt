<template>
 <iframe style="width: 100%;height: 100%;" :src="url" frameborder="0"></iframe>
</template>
<script>
export default {
  name: "ImportCorpus",
  data() {
    return {
      url: window.project.corpusUrl,
    };
  },
}
</script>