let tasks = [];

      // Các phần tử DOM
      const taskContainer = document.getElementById("task-container");
      const formContainer = document.getElementById("form-container");
      const taskForm = document.getElementById("task-form");
      const taskInput = document.getElementById("task-input");
      const taskIdEdit = document.getElementById("task-id-edit");
      const formTitle = document.getElementById("form-title");
      const btnSubmitForm = document.getElementById("btn-submit-form");
      const btnShowAdd = document.getElementById("btn-show-add");
      const btnCloseForm = document.getElementById("btn-close-form");

      // Hàm gọi API lấy dữ liệu từ file data.json
      async function loadTasksFromJSON() {
        try {
          const response = await fetch("data.json");
          if (!response.ok) {
            throw new Error("Không thể tải file data.json");
          }
          const data = await response.json();
          // Đã sửa: Trỏ chính xác tới thuộc tính .tasks trong file JSON
          tasks = data.tasks || [];
          renderTasks();
        } catch (error) {
          console.error("Lỗi: ", error);
          taskContainer.innerHTML = `<div class="alert alert-danger">Lỗi tải dữ liệu. Lưu ý: Bạn cần chạy ứng dụng qua một Live Server (hoặc local server) để trình duyệt không chặn file JSON.</div>`;
        }
      }

      // Hàm render màu sắc tương ứng với Độ ưu tiên (Priority)
      function getPriorityColor(priority) {
        if (priority === "High") return "text-danger";
        if (priority === "Medium") return "text-warning";
        if (priority === "Low") return "text-success";
        return "text-secondary";
      }

      // Hàm render màu sắc/icon vòng tròn tương ứng với Trạng thái (Status)
      function getStatusCircle(status) {
        if (status === "To Do")
          return '<i class="bi bi-circle text-secondary fs-4"></i>';
        if (status === "In Progress")
          return '<i class="bi bi-dash-circle text-primary fs-4"></i>';
        return '<i class="bi bi-check-circle text-primary fs-4"></i>';
      }

      // Hàm vẽ lại danh sách Task lên giao diện
      function renderTasks() {
        taskContainer.innerHTML = "";

        if (tasks.length === 0) {
          taskContainer.innerHTML = `<div class="text-center text-muted py-4">Không có task nào. Hãy thêm task mới!</div>`;
          return;
        }

        tasks.forEach((task) => {
          const taskEl = document.createElement("div");
          taskEl.className =
            "row bg-white p-3 rounded-4 align-items-center shadow-sm mx-0 border border-light";

          taskEl.innerHTML = `
                    <div class="col-12 col-md-4 mb-2 mb-md-0">
                        <span class="text-muted small d-block">Task</span>
                        <span class="fw-semibold text-dark fs-5">${task.name}</span>
                    </div>

                    <div class="col-4 col-md-2">
                        <span class="text-muted small d-block">Priority</span>
                        <span class="fw-bold ${getPriorityColor(task.priority)}">${task.priority}</span>
                    </div>

                    <div class="col-4 col-md-2 text-center">
                        <button class="btn btn-light btn-sm rounded-pill px-3 text-secondary border fw-bold" onclick="toggleStatus(${task.id})">
                            ${task.status}
                        </button>
                    </div>

                    <div class="col-4 col-md-2 text-center">
                        <span class="cursor-pointer" style="cursor: pointer;" onclick="toggleStatus(${task.id})">
                            ${getStatusCircle(task.status)}
                        </span>
                    </div>

                    <div class="col-12 col-md-2 text-md-end text-center mt-2 mt-md-0 d-flex justify-content-md-end justify-content-center gap-2">
                        <button class="btn btn-link text-dark p-1 fs-5" onclick="editTask(${task.id})">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button class="btn btn-link text-danger p-1 fs-5" onclick="deleteTask(${task.id})">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                `;
          taskContainer.appendChild(taskEl);
        });
      }

      // Logic ẩn hiện Form
      btnShowAdd.addEventListener("click", () => {
        formContainer.classList.remove("d-none");
        formTitle.innerText = "Add Task";
        btnSubmitForm.innerText = "Add";
        taskForm.reset();
        taskIdEdit.value = "";
        formContainer.scrollIntoView({ behavior: "smooth" });
      });

      btnCloseForm.addEventListener("click", () => {
        formContainer.classList.add("d-none");
      });

      // Xử lý Sự kiện Submit Form
      taskForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const taskName = taskInput.value.trim();
        const priority = document.querySelector(
          'input[name="priority"]:checked',
        ).value;
        const id = taskIdEdit.value;

        if (id) {
          // Chế độ Sửa (Edit Mode)
          const taskIndex = tasks.findIndex((t) => t.id == id);
          if (taskIndex !== -1) {
            tasks[taskIndex].name = taskName;
            tasks[taskIndex].priority = priority;
          }
        } else {
          // Chế độ Thêm mới (Add Mode)
          const newTask = {
            id: Date.now(),
            name: taskName,
            priority: priority,
            status: "To Do",
          };
          tasks.push(newTask);
        }

        renderTasks();
        formContainer.classList.add("d-none");
        taskForm.reset();
      });

      // Xử lý Xóa Task
      function deleteTask(id) {
        if (confirm("Bạn có chắc chắn muốn xóa task này?")) {
          tasks = tasks.filter((task) => task.id !== id);
          renderTasks();
        }
      }

      // Xử lý Đưa dữ liệu lên form để Sửa
      function editTask(id) {
        const task = tasks.find((t) => t.id === id);
        if (task) {
          formContainer.classList.remove("d-none");
          formTitle.innerText = "Edit Task";
          btnSubmitForm.innerText = "Update";

          taskIdEdit.value = task.id;
          taskInput.value = task.name;

          if (task.priority === "High")
            document.getElementById("prio-high").checked = true;
          else if (task.priority === "Medium")
            document.getElementById("prio-medium").checked = true;
          else if (task.priority === "Low")
            document.getElementById("prio-low").checked = true;

          formContainer.scrollIntoView({ behavior: "smooth" });
        }
      }

      // Xử lý đổi trạng thái xoay vòng
      function toggleStatus(id) {
        const task = tasks.find((t) => t.id === id);
        if (task) {
          if (task.status === "To Do") {
            task.status = "In Progress";
          } else if (task.status === "In Progress") {
            task.status = "Done";
          } else {
            task.status = "To Do";
          }
          renderTasks();
        }
      }

      // Khởi chạy ứng dụng
      loadTasksFromJSON();
