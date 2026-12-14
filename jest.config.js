export default{
    testEnvironment: "node",
    setupFiles:["dotenv/config"],
    testTimeout:30000,

    maxWorkers:"50%",
    workerIdleMemoryLimit: "512MB",
    cache:false
};