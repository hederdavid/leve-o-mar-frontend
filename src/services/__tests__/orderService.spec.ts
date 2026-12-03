import { describe, it, expect, vi, beforeEach } from 'vitest'
import { orderService } from '../orderService'
import { mockOrders } from '@/mocks/orders'
import { mockProducts } from '@/mocks/products'

describe('orderService', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  describe('calculateShipping and lookupShippingAndAddress', () => {
    it('dispara erro para CEPs com tamanho diferente de 8 dígitos', async () => {
      await expect(orderService.calculateShipping('123')).rejects.toThrow('CEP inválido')
      await expect(orderService.lookupShippingAndAddress('123456789')).rejects.toThrow('CEP inválido')
    })

    it('calcula frete para região Sudeste com proteção contra quebra via API', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          address: {
            cep: '01310-100',
            street: 'Avenida Paulista',
            neighborhood: 'Bela Vista',
            city: 'São Paulo',
            state: 'SP'
          },
          options: [
            {
              id: 'pac-seguro',
              name: 'Entrega Padrão Marítima (PAC Protegido)',
              carrier: 'Correios com Seguro Vidro',
              price: 18.9,
              estimatedDays: 4,
              isFragileProtected: true
            },
            {
              id: 'sedex-expresso',
              name: 'Sedex Expresso Brisa',
              carrier: 'Sedex Direto com Embalagem Antichoque',
              price: 32.5,
              estimatedDays: 2,
              isFragileProtected: true
            },
            {
              id: 'loggi-eco',
              name: 'Transportadora Especial Frágil Eco',
              carrier: 'Jadlog Blue Antichoque',
              price: 24.9,
              estimatedDays: 3,
              isFragileProtected: true
            }
          ]
        })
      } as Response)

      const result = await orderService.lookupShippingAndAddress('01310-100')

      expect(result.address.city).toBe('São Paulo')
      expect(result.address.state).toBe('SP')
      expect(result.options.length).toBeGreaterThanOrEqual(3)

      const pac = result.options.find((o) => o.id === 'pac-seguro')
      expect(pac).toBeDefined()
      expect(pac?.isFragileProtected).toBe(true)
      expect(pac?.price).toBe(18.9)
    })

    it('calcula frete para região Nordeste via API', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          address: {
            cep: '40020-000',
            street: 'Praça da Sé',
            neighborhood: 'Centro Histórico',
            city: 'Salvador',
            state: 'BA'
          },
          options: [
            {
              id: 'pac-seguro',
              name: 'Entrega Padrão Marítima (PAC Protegido)',
              carrier: 'Correios com Seguro Vidro',
              price: 29.9,
              estimatedDays: 7,
              isFragileProtected: true
            }
          ]
        })
      } as Response)

      const result = await orderService.lookupShippingAndAddress('40020-000')

      expect(result.address.city).toBe('Salvador')
      expect(result.address.state).toBe('BA')

      const pac = result.options.find((o) => o.id === 'pac-seguro')
      expect(pac).toBeDefined()
      expect(pac?.price).toBe(29.9)
    })
  })

  describe('createOrder', () => {
    it('envia pedido para a API e retorna eventos de rastreio e certificados', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockOrders[0]
      } as Response)

      const order = await orderService.createOrder({
        items: [
          {
            productId: mockProducts[0]!.id,
            quantity: 1,
            isBundleItem: false
          }
        ],
        shippingOptionId: 'pac-seguro',
        paymentMethod: 'PIX',
        customer: {
          name: 'Mariana Silva',
          email: 'mariana@example.com',
          phone: '(11) 98888-7777',
          cpf: '123.456.789-00'
        },
        shippingAddress: {
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP'
        }
      })

      expect(order.id).toBeDefined()
      expect(order.orderNumber).toMatch(/^LOM-\d+$/)
      expect(order.trackingCode).toMatch(/^LOM-BR-\d+BR$/)
      expect(order.trackingEvents.length).toBe(6)
      expect(order.certificates.length).toBe(1)
    })
  })
})
