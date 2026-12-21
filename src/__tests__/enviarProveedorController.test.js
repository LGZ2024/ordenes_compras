import { describe, expect, it, jest } from '@jest/globals'

const enviarOrdenProveedorMock = jest.fn(async () => ({ success: true, messageId: 'mid-1' }))
jest.unstable_mockModule('../modules/compras/services/ordenes.service.js', () => ({
  asignarAprobaciones: jest.fn(),
  cancelarOrden: jest.fn(),
  completarOrden: jest.fn(),
  createOrden: jest.fn(),
  createOrdenDesdeSolicitudDirecta: jest.fn(),
  decidirAprobacion: jest.fn(),
  deleteOrden: jest.fn(),
  enviarAprobacion: jest.fn(),
  enviarOrden: jest.fn(),
  enviarOrdenProveedor: enviarOrdenProveedorMock,
  getOrden: jest.fn(),
  getOrdenPdf: jest.fn(),
  listOrdenes: jest.fn(),
  ordenesAprobadoresOpciones: jest.fn(),
  ordenesOpcionesSolicitudes: jest.fn(),
  updateOrden: jest.fn()
}))

const { ordenesController } = await import('../modules/compras/controllers/ordenes.controller.js')

describe('enviarProveedor controller', () => {
  it('responde 200 con message y data', async () => {
    const res = { status: jest.fn(() => res), json: jest.fn(() => res) }
    await ordenesController.enviarProveedor({ params: { id: '77' }, currentUser: { id: 5 } }, res)
    expect(enviarOrdenProveedorMock).toHaveBeenCalledWith('77', 5)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Correo enviado al proveedor',
      data: { success: true, messageId: 'mid-1' }
    })
  })
})
