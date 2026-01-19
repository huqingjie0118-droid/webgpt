<template>
  <div class="login">
    <div class="login-content">
      <div class="log-left">
        <div class="log-name">
          <div class="log-name-logo">
            <img src="@shared/assets/login/left_logo.png" alt="logo" />
          </div>
          <div class="log-name-content"></div>
        </div>
      </div>
      <div class="log-on">
        <div class="log-on-corner log-on-corner-top-left"></div>
        <div class="log-on-corner log-on-corner-top-right"></div>
        <div class="log-on-corner log-on-corner-bottom-left"></div>
        <div class="log-on-corner log-on-corner-bottom-right"></div>
        <div class="log-on-border log-on-border-left"></div>
        <div class="log-on-border log-on-border-right"></div>
        <div class="license" v-if="licenseData && !licenseData.officialEdition">
          <p>当前为试用版本:</p>
          <p>{{ licenseData.news }}</p>
        </div>
        <div>
          <div class="log-on-name">
            <div>密码登录</div>
            <div class="log-on-line"></div>
          </div>
          <el-form
            @submit.native.prevent
            :model="loginForm"
            :rules="loginRules"
            ref="loginForm"
            label-width="100px"
            class="demo-loginRuleForm"
          >
            <el-form-item class="username" prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                @keyup.enter.native="login"
              ></el-input>
            </el-form-item>
            <el-form-item class="password" prop="permit">
              <el-input
                type="password"
                v-model="loginForm.permit"
                show-password
                @keyup.enter.native="login"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                :disabled="!licenseAvailable"
                @click.native.prevent="login"
              >
                <span v-if="!loading">登 录</span>
                <span v-else>登 录 中...</span>
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                class="edit-password-btn"
                type="plain"
                @click.native.prevent="editPassWord"
              >
                <span class="edit-password-btn-content">修改密码</span>
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <el-dialog
        custom-class="addKnowledge"
        :visible.sync="dialogVisible"
        :close-on-click-modal="false"
        title="修改密码"
      >
        <div class="editPassword">
          <el-form
            @submit.native.prevent
            :model="passwordForm"
            :rules="passwordRules"
            ref="passwordFormRef"
            label-width="100px"
            class="demo-loginRuleForm"
          >
            <el-form-item label="账号" prop="username">
              <el-input
                type="text"
                v-model="passwordForm.username"
                placeholder="请输入账号"
              ></el-input>
            </el-form-item>
            <el-form-item label="原密码" prop="oldPassword">
              <el-input
                type="password"
                v-model="passwordForm.oldPassword"
                placeholder="请输入原密码"
              ></el-input>
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input
                type="password"
                v-model="passwordForm.password"
                placeholder="请输入新密码"
              ></el-input>
            </el-form-item>
            <el-form-item label="确认密码" prop="againPassword">
              <el-input
                type="password"
                v-model="passwordForm.againPassword"
                placeholder="请确认密码"
              ></el-input>
            </el-form-item>
          </el-form>

          <div class="options">
            <el-button
              class="editPassword"
              type="primary"
              @click.native.prevent="savePassword"
              >确认</el-button
            >
          </div>
        </div>
      </el-dialog>
    </div>
    <div class="bottom">中船奥蓝托无锡软件技术有限公司</div>
  </div>
</template>

<script>
import { validate } from "@shared/api/Login";
import { getAll, getSubSystem, getTop } from "@shared/api/System/Permission";
import {
  allowResourceGrades,
  getAllResourceGrade,
  getLowestResourceGrade,
  getUserGradeList,
} from "@shared/api/System/Secrecy";
import { getAllUser, license } from "@shared/api/System/User";
import axios from "@shared/request/request";
import { validatenull } from "@shared/utils/validate";
import moment from "moment";

const ADMIN_IDS = [-1, -2, -3];

export default {
  name: "SharedLoginPage",
  props: {
    appContext: {
      type: String,
      default: "user",
      validator: (value) => ["user", "admin"].includes(value),
    },
    adminLandingPath: {
      type: String,
      default: "/sysMgr",
    },
    userLandingPath: {
      type: String,
      default: "/",
    },
  },
  data() {
    const validateUsername = (rule, value, callback) => {
      if (validatenull(value)) {
        callback(new Error("请输入用户名"));
      } else {
        callback();
      }
    };
    const validatePassword = (rule, value, callback) => {
      if (validatenull(value)) {
        callback(new Error("请输入密码"));
      } else {
        callback();
      }
    };

    return {
      loginForm: {
        username: "",
        permit: "",
        grant_type: "password",
        client_id: window.VUE_APP_OAUTH_CLIENT_ID || "orientgpt-admin-default",
        client_secret: window.VUE_APP_OAUTH_CLIENT_SECRET || "default-secret-change-in-production",
        firstTabPath: "",
      },
      loginRules: {
        username: [
          { required: true, trigger: "blur", validator: validateUsername },
        ],
        permit: [
          { required: true, trigger: "blur", validator: validatePassword },
        ],
      },
      loading: false,
      redirect: undefined,
      licenseData: {},
      dialogVisible: false,
      passwordRules: {
        username: [{ required: true, message: "请输入账号", trigger: "blur" }],
        oldPassword: [
          { required: true, message: "请输入原密码", trigger: "blur" },
        ],
        password: [{ required: true, message: "请输入密码", trigger: "blur" }],
        againPassword: [
          {
            required: true,
            message: "请再次输入修改后的密码",
            trigger: "blur",
          },
          {
            validator: (rule, value, callback) => {
              if (!value) {
                return callback(new Error("请再次输入修改后的密码"));
              } else if (this.passwordForm.password !== value) {
                return callback(new Error("请确保两次输入的密码保持一致"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
      },
      passwordForm: {
        username: " ",
        oldPassword: " ",
        password: " ",
        againPassword: " ",
      },
    };
  },
  computed: {
    licenseAvailable() {
      if (!this.licenseData) {
        return true;
      }
      if (this.licenseData.officialEdition) {
        return true;
      }
      return !this.licenseData.isOverdue;
    },
    resolvedAdminBaseUrl() {
      return (
        (window.project && window.project.adminBaseUrl) ||
        process.env.VUE_APP_ADMIN_BASE_URL ||
        this.getLocalUrlWithPort(7082, "#/sysMgr")
      );
    },
    resolvedUserBaseUrl() {
      return (
        (window.project && window.project.loginUrl) ||
        process.env.VUE_APP_LOGIN_URL ||
        this.getLocalUrlWithPort(7083, "#/login")
      );
    },
  },
  watch: {
    $route: {
      handler(route) {
        this.redirect = route.query && route.query.redirect;
        if (route.query && Object.prototype.hasOwnProperty.call(route.query, "username")) {
          const userInfo = {
            username: route.query.username,
            permit: "ORIENT_COLLAB", // OAuth 2.0标准：使用明文密码
          };
          this.loginForm = Object.assign({}, this.loginForm, userInfo);
          this.notNeeded();
        }
      },
      deep: true,
      immediate: true,
    },
  },
  created() {
    this.getLicense();
  },
  methods: {
    getLocalUrlWithPort(port, hashPath) {
      try {
        const current = new URL(window.location.href);
        current.port = `${port}`;
        current.pathname = "/";
        current.search = "";
        current.hash = hashPath.startsWith("#") ? hashPath : `#${hashPath}`;
        return current.toString();
      } catch (error) {
        console.warn("无法根据端口生成URL", error);
        return `http://localhost:${port}/${hashPath.replace(/^#/, "#")}`;
      }
    },
    async savePassword() {
      this.$refs.passwordFormRef.validate((valid) => {
        if (!valid) {
          return;
        }
        const form = {
          permit: this.passwordForm.oldPassword, // OAuth 2.0标准：使用明文密码
          username: this.passwordForm.username,
        };
        this.$store
          .dispatch("user/login", form)
          .then(() => {
            axios({
              url: "/api/sysMgr/webapi/account-strategy/update-password",
              method: "PUT",
              data: {
                password: this.passwordForm.password,
                username: this.passwordForm.username,
              },
            })
              .then(({ data }) => {
                if (data.success) {
                  this.$message.success(data.msg);
                  this.dialogVisible = false;
                }
              })
              .catch((err) => {
                console.log(err);
              });
          })
          .catch(() => {
            this.$message.error("用户名或密码错误,请重新输入!");
          });
      });
    },
    getLicense() {
      license().then((res) => {
        if (res.data.code === 200) {
          this.licenseData = res.data.results;
          this.licenseData.isOverdue = moment(this.licenseData.expirationDate).isBefore(moment());
          if (!this.licenseData.isOverdue) {
            this.licenseData.days = moment(this.licenseData.expirationDate).diff(moment(), "days");
            this.licenseData.news = `剩余试用时间${this.licenseData.days}天`;
          } else {
            this.licenseData.news = this.licenseData.expiredPrompt;
          }
        }
      });
    },
    async notNeeded() {
      this.loading = true;
      const form = this._.cloneDeep(this.loginForm);
      // OAuth 2.0标准：不再使用base64编码
      try {
        await this.$store.dispatch("user/login", form);
        await this.primeUserContext();
        this.handlePostLoginNavigation();
      } catch (error) {
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async primeUserContext() {
      const requests = [
        (async () => {
          const { data } = await getTop();
          window.localStorage.setItem("topFunc", JSON.stringify(data.results));
        })(),
        (async () => {
          const { data } = await getSubSystem();
          window.localStorage.setItem("subFunc", JSON.stringify(data.results));
        })(),
        (async () => {
          const { data } = await getAll();
          window.localStorage.setItem(
            "allFunc",
            JSON.stringify(data.results.map((i) => i.vueRoute))
          );
          const allBtn = {};
          (data.results || []).forEach((i) => {
            (i.buttons || []).forEach((btn) => {
              allBtn[`${i.vueRoute}#${btn.btnKey}`] = btn.selected;
            });
          });
          window.localStorage.setItem("allBtn", JSON.stringify(allBtn));
        })(),
        (async () => {
          const { data } = await getAllUser();
          if (data.success) {
            const userMap = {};
            data.results.forEach((item) => {
              userMap[item.id] = {
                id: item.id,
                fullName: item.fullName,
                deptName: (item.departments[0] || {}).name,
                duty: item.duty,
                profession: item.profession,
                phone: item.phone,
                mobile: item.mobile,
                email: item.email,
              };
            });
            window.localStorage.setItem("userMap", JSON.stringify(userMap));
          }
        })(),
        (async () => {
          const { data } = await getUserGradeList();
          if (data.success) {
            localStorage.setItem("userSecrecy", JSON.stringify(data.results));
            this.$store.commit("SET_USER_SECRECY_LIST", data.results);
          }
        })(),
        (async () => {
          const { data } = await getLowestResourceGrade();
          if (data.success && !validatenull(data.results)) {
            localStorage.setItem("lowestResourceGrade", JSON.stringify(data.results));
            this.$store.commit("SET_LOWEST_RESOURCE_GRADE", data.results);
          }
        })(),
        (async () => {
          const { data } = await allowResourceGrades();
          if (data.success) {
            localStorage.setItem("userAllowResourceGrades", JSON.stringify(data.results));
            const codes = data.results.map((item) => item.code);
            localStorage.setItem("userAllowResourceGradesChat", JSON.stringify(codes.join(",")));
            this.$store.commit("SET_ALLOW_RESOURCE_GRADES", data.results);
          }
        })(),
        (async () => {
          const { data } = await getAllResourceGrade();
          if (data.success) {
            const map = {};
            data.results.forEach((item) => {
              map[item.code] = item.text;
            });
            localStorage.setItem("AllResourceGrade", JSON.stringify(map));
            this.$store.commit("SET_RESOURCE_GRADE_MAP", map);
            this.$store.commit("SET_RESOURCE_GRADE_LIST", data.results);
          }
        })(),
      ];

      await Promise.all(requests);
    },
    async login() {
      try {
        const valid = await this.$refs.loginForm.validate();
        if (!valid) {
          return;
        }

        const form = this._.cloneDeep(this.loginForm);
        // OAuth 2.0标准：不再使用base64编码，直接传输明文密码（依赖HTTPS）
        // form.permit 保持明文
        // form.client_secret 保持明文

        const { data } = await validate(form);
        const res = data.results;

        if (!res.validate) {
          this.$message.error(res.errorMsg);
          return;
        }

        if (!this.licenseAvailable) {
          return;
        }

        this.loading = true;
        await this.$store.dispatch("user/login", form);
        await this.primeUserContext();
        this.handlePostLoginNavigation();
      } catch (error) {
        console.error(error);
        this.$message.error("登录失败，请重试！");
      } finally {
        this.loading = false;
      }
    },
    handlePostLoginNavigation() {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      const userId = Number(userInfo.id);
      const isAdmin = ADMIN_IDS.includes(userId);
      const form = this._.cloneDeep(this.loginForm);
      // OAuth 2.0标准：不再使用base64编码

      // (1) 如果isAdmin是true就直接登录到admin
      if (isAdmin) {
        if (this.appContext === "admin") {
          this.$router.push({ path: this.adminLandingPath });
        } else {
          this.$message.error("管理员账号不允许在用户端登录，将跳转至管理员端");
          window.localStorage.clear();
          // 跳转到admin环境并带上自动登录标记
          window.location.href = this.resolvedAdminBaseUrl;
        }
        return;
      }
      
      // (2) 如果isAdmin是false就直接登录到user
      if (this.appContext === "admin") {
        // 如果当前在admin环境，则直接登录到user
        this.$message.error("普通账号不允许在管理员端登录，将跳转至用户端");

        window.localStorage.clear();
        // 跳转到user环境并带上自动登录标记
        window.location.href = this.resolvedUserBaseUrl;
        return;
      }
      
      // 在user环境中，直接使用router跳转
      const redirectPath = this.redirect || this.userLandingPath;
      this.$router.push({ path: redirectPath });
    },
    initClientModule(topFunc) {
      if (window.setQuickModuleSelect) {
        topFunc.forEach((item) => {
          this.$OrientClientHelper.setQuickModuleSelect(
            3,
            item.name,
            "/#" + item.vueRoute
          );
        });
      }
    },
    editPassWord() {
      this.dialogVisible = true;
      this.passwordForm = {
        username: "",
        oldPassword: "",
        password: "",
        againPassword: "",
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.login {
  width: 100%;
  height: 100%;
  margin: auto;
  .login-content {
    display: flex;
    flex-flow: row nowrap;
    width: 100%;
    height: 100%;
    margin: auto;
    background: url(@shared/assets/login/login.png) no-repeat left top/100% 100%;
  }
  .bottom {
    position: absolute;
    bottom: 50px;
    width: 100%;
    text-align: center;
    font-family: Microsoft YaHei;
    font-weight: 400;
    font-size: 22px;
    line-height: 100%;
    letter-spacing: 8%;
    color: #ffffff;
  }
}

.login .log-left {
  width: 62%;
  height: 100%;
  position: relative;
}

.login .log-name {
  position: absolute;
  left: 20%;
  top: 20%;
  display: flex;
  flex-flow: row nowrap;
}

.login .log-name {
  & > .log-name-logo {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 185px;
    img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
  }
  & > .log-name-content {
    background: url(@shared/assets/login/logName.svg) no-repeat left center/100% 100%;
    width: 295px;
    height: 62px;
  }
}

.login .log-on {
  position: absolute;
  right: 10%;
  top: 20%;
  width: 30%;
  height: 60%;
  background: url(@shared/assets/login/loginBox.png) no-repeat left center/100% 100%;
  .log-on-corner {
    position: absolute;
    width: 17px;
    height: 17px;
    background-size: cover;
    background-repeat: no-repeat;
  }

  .log-on-corner-top-left {
    top: 0;
    left: 0;
    background-image: url(@shared/assets/login/triangle-top-left.png);
  }

  .log-on-corner-top-right {
    top: 0;
    right: 0;
    background-image: url(@shared/assets/login/triangle-top-right.png);
  }

  .log-on-corner-bottom-left {
    bottom: 0;
    left: 0;
    background-image: url(@shared/assets/login/triangle-bottom-left.png);
  }

  .log-on-corner-bottom-right {
    bottom: 0;
    right: 0;
    background-image: url(@shared/assets/login/triangle-bottom-right.png);
  }

  .log-on-border {
    position: absolute;
    top: 30%;
    height: 40%;
    width: 5px;
    background-size: cover;
    background-repeat: no-repeat;
  }

  .log-on-border-left {
    left: 0;
    background-image: url(@shared/assets/login/left_border.png);
  }

  .log-on-border-right {
    right: 0;
    background-image: url(@shared/assets/login/right_border.png);
  }
}

.login .log-on .log-on-name {
  font-size: 28px;
  height: 10%;
  margin-top: 8%;
  font-weight: 600;
  text-align: center;
  color: #ffffff;
  & > .log-on-line {
    border-bottom: 4px solid #215be0;
    width: 10%; /* 设置 div 的宽度 */
    margin: 0 auto; /* 居中对齐 div */
  }
}

.log-on-name > div:nth-child(2) {
  font-size: 20px;
  margin-top: 16px;
}

.login .log-on > div {
  width: 22vw;
  margin: 0 auto;
  height: 100%;
}

.demo-loginRuleForm {
  & > .username {
    margin-top: 40px;
    margin-bottom: 30px;
  }
  & > .password {
    margin-bottom: 60px;
  }
}
.login .log-on ::v-deep .el-form-item__content {
  margin: 0 !important;

  p {
    margin-bottom: 8px;
  }
}

::v-deep .el-input--small .el-input__inner {
  height: 6vh;
  font-size: 18px;
}

.el-button {
  width: 22vw;
  height: 6vh;
  margin-top: 20px;
  font-size: 18px;
}
.edit-password-btn {
  border: none; /* 去除边框 */
  box-shadow: none; /* 去除阴影 */
}
.edit-password-btn-content {
  color: #2c67d2;
}

.el-form > .el-form-item:nth-child(3) {
  clear: both;
}

.el-form > .el-form-item:nth-child(3) .el-link {
  float: right;
}
.license {
  position: absolute;
  top: 26px;
  left: 10px;
  font-family: "SimHei";
  font-size: 14px;
  color: #dc362e;
  & > p:nth-child(2) {
    margin-left: 20px;
  }
}
.editPassword {
  .options {
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    ::v-deep .el-button {
      width: unset;
      height: unset;
      margin-top: 20px;
      font-size: 18px;
      margin-left: auto;
    }
  }
}
</style>
