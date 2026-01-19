<template>
  <!-- 消息类型示例组件，用于展示各种消息类型的示例 -->
  <div class="message-example">
    <h3>消息类型示例</h3>
    <div class="examples">
      <!-- 文本消息示例 -->
      <div class="example">
        <h4>文本消息</h4>
        <enhanced-chat-message :message="textMessage" />
      </div>
      
      <!-- 深度思考标签示例 -->
      <div class="example">
        <h4>深度思考标签</h4>
        <enhanced-chat-message :message="deepThoughtMessage" />
      </div>
      
      <!-- 图片消息示例 -->
      <div class="example">
        <h4>图片消息</h4>
        <enhanced-chat-message :message="imageMessage" />
      </div>
      
      <!-- ECharts图表消息示例 -->
      <div class="example">
        <h4>ECharts图表</h4>
        <enhanced-chat-message :message="echartMessage" />
      </div>
      
      <!-- Mermaid图表消息示例 -->
      <div class="example">
        <h4>Mermaid图表</h4>
        <enhanced-chat-message :message="mermaidMessage" />
      </div>
      
      <!-- 表单消息示例 -->
      <div class="example">
        <h4>表单消息</h4>
        <enhanced-chat-message :message="formMessage" @form-submit="handleFormSubmit" />
      </div>
    </div>
  </div>
</template>

<script>
import EnhancedChatMessage from "./EnhancedChatMessage.vue";

export default {
  name: "MessageExample",
  components: {
    EnhancedChatMessage
  },
  data() {
    return {
      // 文本消息
      textMessage: {
        id: 1,
        type: "text",
        content: "这是一条普通的文本消息，支持**粗体**和*斜体*，以及[链接](https://example.com)。"
      },
      
      // 深度思考标签消息
      deepThoughtMessage: {
        id: 2,
        type: "deep_thought",
        content: {
          summary: "思考过程",
          details: "这是深度思考的详细过程，包含分析步骤和推理逻辑。"
        }
      },
      
      // 图片消息
      imageMessage: {
        id: 3,
        type: "image",
        content: {
          url: "https://via.placeholder.com/300x200",
          alt: "示例图片"
        }
      },
      
      // ECharts图表消息
      echartMessage: {
        id: 4,
        type: "echart",
        content: {
          options: {
            title: {
              text: 'ECharts 入门示例'
            },
            tooltip: {},
            xAxis: {
              data: ['衬衫', '羊毛衫', '雪纺衫', '裤子', '高跟鞋', '袜子']
            },
            yAxis: {},
            series: [{
              name: '销量',
              type: 'bar',
              data: [5, 20, 36, 10, 10, 20]
            }]
          }
        }
      },
      
      // Mermaid图表消息
      mermaidMessage: {
        id: 5,
        type: "mermaid",
        content: {
          code: `graph TD
  A[Christmas] --> B(Go shopping)
  B --> C{Let me think}
  C -->|One| D[Laptop]
  C -->|Two| E[iPhone]
  C -->|Three| F[Car]`
        }
      },
      
      // 表单消息
      formMessage: {
        id: 6,
        type: "form",
        content: {
          fields: [
            {
              name: "name",
              label: "姓名",
              type: "text",
              placeholder: "请输入姓名"
            },
            {
              name: "email",
              label: "邮箱",
              type: "text",
              placeholder: "请输入邮箱"
            },
            {
              name: "gender",
              label: "性别",
              type: "select",
              options: [
                { label: "男", value: "male" },
                { label: "女", value: "female" }
              ]
            }
          ],
          rules: {
            name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
            email: [
              { required: true, message: '请输入邮箱地址', trigger: 'blur' },
              { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }
            ]
          }
        }
      }
    };
  },
  methods: {
    handleFormSubmit(data) {
      console.log("表单提交数据:", data);
      this.$message.success("表单提交成功");
    }
  }
};
</script>

<style lang="scss" scoped>
.message-example {
  padding: 20px;
  
  .examples {
    display: flex;
    flex-direction: column;
    gap: 30px;
    
    .example {
      padding: 20px;
      border: 1px solid #eee;
      border-radius: 4px;
      background: #f9f9f9;
    }
  }
}
</style>