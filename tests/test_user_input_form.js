import { IGetAppParametersResponse } from './src/api/DifyClient/index.js';

// 模拟从 getAppParameters 接口返回的数据
const mockData = {
  "opening_statement": "",
  "suggested_questions": [],
  "suggested_questions_after_answer": {
      "enabled": false
  },
  "speech_to_text": {
      "enabled": false
  },
  "text_to_speech": {
      "enabled": false,
      "voice": "",
      "language": ""
  },
  "retriever_resource": {
      "enabled": true
  },
  "annotation_reply": {
      "enabled": false
  },
  "more_like_this": {
      "enabled": false
  },
  "user_input_form": [
      {
          "text-input": {
              "variable": "pdt",
              "label": "判断题数量",
              "type": "text-input",
              "max_length": 48,
              "required": false,
              "options": []
          }
      },
      {
          "text-input": {
              "variable": "tkt",
              "label": "填空题数量",
              "type": "text-input",
              "max_length": 48,
              "required": false,
              "options": []
          }
      },
      {
          "text-input": {
              "variable": "xzt",
              "label": "选择题数量",
              "type": "text-input",
              "max_length": 48,
              "required": false,
              "options": []
          }
      }
  ],
  "sensitive_word_avoidance": {
      "enabled": false
  },
  "file_upload": {
      "image": {
          "enabled": false,
          "number_limits": 3,
          "transfer_methods": [
              "local_file",
              "remote_url"
          ]
      },
      "enabled": true,
      "allowed_file_types": [
          "document"
      ],
      "allowed_file_extensions": [
          ".JPG",
          ".JPEG",
          ".PNG",
          ".GIF",
          ".WEBP",
          ".SVG"
      ],
      "allowed_file_upload_methods": [
          "remote_url",
          "local_file"
      ],
      "number_limits": 3,
      "fileUploadConfig": {
          "file_size_limit": 1500,
          "batch_count_limit": 50,
          "image_file_size_limit": 10,
          "video_file_size_limit": 100,
          "audio_file_size_limit": 50,
          "workflow_file_upload_limit": 10
      }
  },
  "system_parameters": {
      "image_file_size_limit": 10,
      "video_file_size_limit": 100,
      "audio_file_size_limit": 50,
      "file_size_limit": 1500,
      "workflow_file_upload_limit": 10
  }
};

// 测试修复后的代码
const response = new IGetAppParametersResponse(mockData);
console.log('user_input_form length:', response.user_input_form.length);
console.log('First item variable:', response.user_input_form[0]?.variable);
console.log('First item label:', response.user_input_form[0]?.label);
console.log('All items:', response.user_input_form);