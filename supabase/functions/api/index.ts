import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname;

    // GET /api/products
    if (path === '/api/products' && req.method === 'GET') {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /api/products
    if (path === '/api/products' && req.method === 'POST') {
      const body = await req.json();
      const { name, price } = body;

      if (!name || !price) {
        return new Response(JSON.stringify({ error: 'Nome e preço são obrigatórios' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (price <= 0) {
        return new Response(JSON.stringify({ error: 'Preço deve ser maior que zero' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data, error } = await supabase
        .from('products')
        .insert({ name, price })
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /api/products/:id
    if (path.match(/^\/api\/products\/\d+$/) && req.method === 'GET') {
      const id = path.split('/').pop();
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        return new Response(JSON.stringify({ error: 'Produto não encontrado' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // PUT /api/products/:id
    if (path.match(/^\/api\/products\/\d+$/) && req.method === 'PUT') {
      const id = path.split('/').pop();
      const body = await req.json();
      const { name, price } = body;

      if (!name || !price) {
        return new Response(JSON.stringify({ error: 'Nome e preço são obrigatórios' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (price <= 0) {
        return new Response(JSON.stringify({ error: 'Preço deve ser maior que zero' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data, error } = await supabase
        .from('products')
        .update({ name, price })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /api/orders
    if (path === '/api/orders' && req.method === 'GET') {
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const { data: items } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', order.id);

          return { ...order, items: items || [] };
        })
      );

      return new Response(JSON.stringify(ordersWithItems), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /api/orders/:id
    if (path.match(/^\/api\/orders\/\d+$/) && req.method === 'GET') {
      const id = path.split('/').pop();
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (orderError) throw orderError;
      if (!order) {
        return new Response(JSON.stringify({ error: 'Pedido não encontrado' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: items } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', id);

      return new Response(JSON.stringify({ ...order, items: items || [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /api/orders
    if (path === '/api/orders' && req.method === 'POST') {
      const body = await req.json();
      const { items } = body;

      if (!items || items.length === 0) {
        return new Response(JSON.stringify({ error: 'Itens são obrigatórios' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const total = items.reduce((sum: number, item: any) => sum + (item.quantity * item.price), 0);

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({ total, status: 'pending', customer_id: 1 })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item: any) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      const { data: createdItems } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', order.id);

      return new Response(JSON.stringify({ ...order, items: createdItems || [] }), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // PUT /api/orders/:id
    if (path.match(/^\/api\/orders\/\d+$/) && req.method === 'PUT') {
      const id = path.split('/').pop();
      const body = await req.json();
      const { items } = body;

      if (!items || items.length === 0) {
        return new Response(JSON.stringify({ error: 'Itens são obrigatórios' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const total = items.reduce((sum: number, item: any) => sum + (item.quantity * item.price), 0);

      const { error: deleteError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', id);

      if (deleteError) throw deleteError;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .update({ total })
        .eq('id', id)
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item: any) => ({
        order_id: id,
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      const { data: updatedItems } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', id);

      return new Response(JSON.stringify({ ...order, items: updatedItems || [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // DELETE /api/orders/:id
    if (path.match(/^\/api\/orders\/\d+$/) && req.method === 'DELETE') {
      const id = path.split('/').pop();

      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);

      if (error) throw error;

      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // GET /api/customer
    if (path === '/api/customer' && req.method === 'GET') {
      // The customers.id in the DB may be a UUID (string). Instead of
      // filtering by a numeric id (1) which can result in no match and a 404,
      // fetch the first customer available.
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        return new Response(JSON.stringify({ error: 'Cliente não encontrado' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Rota não encontrada' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});