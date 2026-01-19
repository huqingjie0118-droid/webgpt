<!--
 * @description:模型生成
 * @author: 张子茂
 * @date: 2025年4月16日 21:52
 -->

<template>
  <iframe
    style="width: 100%; height: 100%"
    :src="url"
    frameborder="0"
  ></iframe>
</template>
<script>
export default {
  name: "ModelGeneration",
  data() {
    return {
      url: window.project.toolUrl,
    };
  },
};
</script>
