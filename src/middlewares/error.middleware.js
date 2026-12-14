export function errorMiddleware(err, req, res, next) {
  if(!err.isOperational){
    console.error({
      message:err.message,
      stack:err.stack
    })
  }else{
    console.warn(`[Erro Operacional] ${err.statusCode}:${err.message}`);
  }

  if(res.headersSent){
    return next(err);
  }
  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : "Erro interno no servidor";

  return res.status(statusCode).json({
    status: "error",
    error: message,
  });
}
