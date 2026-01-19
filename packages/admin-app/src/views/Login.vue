<template>
  <login-page app-context="admin" admin-landing-path="/sysMgr" user-landing-path="/" />
</template>

<script>
import LoginPage from "@shared/components/login/LoginPage.vue";

export default {
  name: "AdminLogin",
  components: { LoginPage },
};
</script>
